package com.example.placement.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.ResultSet;
import java.sql.Statement;

/**
 * Lets one copy of the app at a time create the built-in accounts and sample data. If that copy dies,
 * its database connection closes and MySQL gives the lock to the next one.
 */
@Configuration
public class StartupLock {

    private static final String NAME = "'placement-startup'";

    private final DataSource dataSource;
    private Connection connection;

    public StartupLock(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    @Bean
    @Order(0)
    CommandLineRunner takeStartupLock() {
        return args -> {
            connection = dataSource.getConnection();
            try (Statement statement = connection.createStatement();
                 ResultSet result = statement.executeQuery("SELECT GET_LOCK(" + NAME + ", 120)")) {
                if (!result.next() || result.getInt(1) != 1) {
                    throw new IllegalStateException("Another copy of the app is still preparing the database");
                }
            }
        };
    }

    @Bean
    @Order(3)
    CommandLineRunner releaseStartupLock() {
        return args -> {
            try (Connection held = connection; Statement statement = held.createStatement()) {
                statement.execute("SELECT RELEASE_LOCK(" + NAME + ")");
            }
        };
    }
}
