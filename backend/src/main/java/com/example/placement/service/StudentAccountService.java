package com.example.placement.service;

import com.example.placement.config.PasswordAutoEncoderRunner;
import com.example.placement.dto.LoginResponse;
import com.example.placement.dto.RegisterRequest;
import com.example.placement.dto.StudentProfileRequest;
import com.example.placement.model.Skill;
import com.example.placement.model.Student;
import com.example.placement.model.User;
import com.example.placement.repository.ApplicationRepository;
import com.example.placement.repository.SkillRepository;
import com.example.placement.repository.StudentRepository;
import com.example.placement.repository.UserRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;
import java.time.Year;
import java.util.Locale;
import java.util.NoSuchElementException;
import java.util.regex.Pattern;

/** Student sign-up and self-service profile editing. */
@Service
public class StudentAccountService {

    private static final int MAX_EXTRA_SKILLS = 15;
    private static final Pattern SKILL_NAME = Pattern.compile("(?=.*\\p{L})[\\p{L}\\p{M}\\p{N} +#./&()-]+");
    private static final Pattern PHONE = Pattern.compile("^\\+?[0-9]{10,14}$");
    private static final Pattern WEB_LINK = Pattern.compile("^https?://[^\\s/]+\\S*$", Pattern.CASE_INSENSITIVE);

    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final ApplicationRepository applicationRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final SkillRepository skillRepository;

    public StudentAccountService(UserRepository userRepository,
                                 StudentRepository studentRepository,
                                 ApplicationRepository applicationRepository,
                                 PasswordEncoder passwordEncoder,
                                 JwtService jwtService,
                                 SkillRepository skillRepository) {
        this.userRepository = userRepository;
        this.studentRepository = studentRepository;
        this.applicationRepository = applicationRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.skillRepository = skillRepository;
    }

    /** A checked sign-up. The password is already hashed. */
    public record NewStudent(String email, String passwordHash, StudentProfileRequest profile) {
    }

    @Transactional
    public LoginResponse register(RegisterRequest request) {
        return create(prepare(request));
    }

    /** Checks everything about a sign-up without saving it. */
    public NewStudent prepare(RegisterRequest request) {
        String email = required(request.email(), "Email", 150).toLowerCase(Locale.ROOT);
        if (!UserService.EMAIL_PATTERN.matcher(email).matches()) {
            throw new IllegalArgumentException("Enter a valid email address");
        }
        String password = checkPassword(request.password());
        Student draft = new Student();
        draft.setUser(new User());
        applyProfile(draft, request.profile());
        String passwordHash = passwordEncoder.encode(password); // slow, so done before the first query
        if (PasswordAutoEncoderRunner.isBuiltIn(email) || userRepository.findByEmail(email).isPresent()) {
            throw new IllegalArgumentException("An account with this email already exists");
        }

        return new NewStudent(email, passwordHash, request.profile());
    }

    /** Creates the login and the profile together. The role is always STUDENT. */
    @Transactional
    public LoginResponse create(NewStudent account) {
        String email = account.email();
        User user = new User();
        user.setEmail(email);
        user.setPassword(account.passwordHash());
        user.setRole("STUDENT");

        Student student = new Student();
        student.setUser(user);
        applyProfile(student, account.profile());

        try {
            user = userRepository.save(user);
        } catch (DataIntegrityViolationException e) { // the same email signed up at the same moment
            throw new IllegalArgumentException("An account with this email already exists");
        }
        student.setUser(user);
        studentRepository.save(student);

        String token = jwtService.generateToken(user.getId(), email, user.getRole());
        return new LoginResponse("Account created", user.getRole(), email, user.getId(), token);
    }

    public static String checkPassword(String password) {
        // BCrypt only reads the first 72 bytes
        if (password == null || password.isBlank() || password.length() < 8
                || password.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new IllegalArgumentException("Password must be 8 to 72 characters long");
        }
        if (!password.equals(password.trim())) {
            throw new IllegalArgumentException("Password cannot start or end with a space");
        }
        return password;
    }

    /** Refuses the edit if the profile changed since {@code expectedVersion} was loaded (null skips this check). */
    @Transactional
    public Student updateProfile(String email, StudentProfileRequest profile, String expectedVersion) {
        studentRepository.lockByUserEmail(email); // an application must not slip in between the checks
        Student student = studentRepository.findByUserEmail(email)
                .orElseThrow(() -> new NoSuchElementException("Student profile not found"));
        if (expectedVersion != null && !expectedVersion.equals(student.getProfileVersion())) {
            throw new OptimisticLockingFailureException("The profile was changed on another device");
        }
        BigDecimal previous = student.getCgpa();

        applyProfile(student, profile);

        // Companies shortlist on CGPA, so it must not change once an application is out
        if (previous != null && previous.compareTo(student.getCgpa()) != 0
                && !applicationRepository.findByStudentUserEmail(email).isEmpty()) {
            throw new IllegalArgumentException("CGPA cannot be changed after you have applied for a job");
        }

        userRepository.save(student.getUser());
        return studentRepository.save(student);
    }

    private void applyProfile(Student student, StudentProfileRequest profile) {
        if (profile == null) {
            throw new IllegalArgumentException("Profile details are required");
        }
        int latestYear = Year.now().getValue() + 6;
        if (profile.graduationYear() == null || profile.graduationYear() < 2000 || profile.graduationYear() > latestYear) {
            throw new IllegalArgumentException("Graduation year must be between 2000 and " + latestYear);
        }
        BigDecimal cgpa = profile.cgpa();
        if (cgpa == null || cgpa.signum() < 0 || cgpa.compareTo(BigDecimal.TEN) > 0) {
            throw new IllegalArgumentException("CGPA must be between 0 and 10");
        }
        if (cgpa.stripTrailingZeros().scale() > 2) {
            throw new IllegalArgumentException("CGPA can have at most 2 decimal places");
        }
        String phone = optional(profile.phone(), "Phone number", 30);
        if (phone != null) {
            phone = phone.replaceAll("[\\s-]", "");
            if (!PHONE.matcher(phone).matches()) {
                throw new IllegalArgumentException("Enter a valid phone number with 10 to 14 digits");
            }
        }
        // Recruiters click this link, so only ordinary web addresses are allowed
        String resumeUrl = optional(profile.resumeUrl(), "Resume link", 255);
        if (resumeUrl != null && !WEB_LINK.matcher(resumeUrl).matches()) {
            throw new IllegalArgumentException("Resume link must start with http:// or https://");
        }

        student.getUser().setName(required(profile.name(), "Name", 100));
        student.setCollege(required(profile.college(), "College", 150));
        student.setDegree(required(profile.degree(), "Degree", 100));
        student.setBranch(required(profile.branch(), "Branch", 100));
        student.setGraduationYear(profile.graduationYear());
        student.setCgpa(cgpa);
        student.setPhone(phone);
        student.setResumeUrl(resumeUrl);
        if (profile.skillIds() != null) {
            student.setSkills(skillRepository.require(profile.skillIds()));
        }
        if (profile.extraSkills() != null) {
            applyExtraSkills(student, profile.extraSkills());
        }
    }

    /** A typed skill that is on the list after all becomes the listed one, so it counts for jobs. */
    private void applyExtraSkills(Student student, List<String> names) {
        Map<String, String> extra = new LinkedHashMap<>();
        for (String name : names) {
            String text = name == null ? "" : name.strip().replaceAll("\\s+", " ");
            if (text.isEmpty() || text.length() > 40 || !SKILL_NAME.matcher(text).matches()) {
                throw new IllegalArgumentException("A skill needs a letter and can have up to 40 letters, numbers, spaces and + # . / & ( ) -");
            }
            extra.putIfAbsent(text.toLowerCase(Locale.ROOT), text);
        }
        if (!extra.isEmpty()) {
            Set<Skill> skills = new HashSet<>(student.getSkills());
            Set<Long> has = skills.stream().map(Skill::getId).collect(Collectors.toSet());
            for (Skill listed : skillRepository.findAll()) {
                if (extra.remove(listed.getName().toLowerCase(Locale.ROOT)) != null && has.add(listed.getId())) {
                    skills.add(listed);
                }
            }
            student.setSkills(skills);
        }
        if (extra.size() > MAX_EXTRA_SKILLS) {
            throw new IllegalArgumentException("You can add up to " + MAX_EXTRA_SKILLS + " skills of your own");
        }
        student.setExtraSkills(List.copyOf(extra.values()));
    }

    private static String required(String value, String field, int maxLength) {
        String text = optional(value, field, maxLength);
        if (text == null) {
            throw new IllegalArgumentException(field + " is required");
        }
        return text;
    }

    private static String optional(String value, String field, int maxLength) {
        if (value == null || value.isBlank()) {
            return null;
        }
        String text = value.trim();
        if (text.length() > maxLength) {
            throw new IllegalArgumentException(field + " can have at most " + maxLength + " characters");
        }
        return text;
    }
}
