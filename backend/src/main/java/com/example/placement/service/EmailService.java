package com.example.placement.service;

import jakarta.annotation.PostConstruct;
import jakarta.annotation.PreDestroy;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.RejectedExecutionException;
import java.util.concurrent.ThreadPoolExecutor;
import java.util.concurrent.TimeUnit;

/** Sends emails in the background, so a slow mail server never holds up a request. */
@Service
public class EmailService {

    private static final Logger logger = LoggerFactory.getLogger(EmailService.class);

    private final JavaMailSender mailSender;
    private final String host;
    private final String from;
    private final ThreadPoolExecutor sender =
            new ThreadPoolExecutor(4, 4, 0, TimeUnit.SECONDS, new LinkedBlockingQueue<>(5000));

    public EmailService(JavaMailSender mailSender,
                        @Value("${spring.mail.host:}") String host,
                        @Value("${app.mail-from:}") String from) {
        this.mailSender = mailSender;
        this.host = host;
        this.from = from;
    }

    @PostConstruct
    void warnIfOff() {
        if (!isEnabled()) {
            logger.warn("MAIL_HOST is not set: new accounts are NOT verified by email and forgotten passwords cannot be reset");
        }
    }

    public boolean isEnabled() {
        return !host.isBlank();
    }

    public void send(String to, String subject, String text) {
        if (!isEnabled()) {
            return;
        }
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(from);
        message.setTo(to);
        message.setSubject(subject);
        message.setText(text);
        try {
            sender.execute(() -> {
                try {
                    mailSender.send(message);
                } catch (Exception e) {
                    logger.error("An email could not be sent: {}", e.getMessage());
                }
            });
        } catch (RejectedExecutionException e) {
            logger.error("An email was dropped because too many are waiting");
        }
    }

    @PreDestroy
    void finish() throws InterruptedException {
        sender.shutdown();
        sender.awaitTermination(20, TimeUnit.SECONDS);
    }
}
