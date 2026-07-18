package com.feedback.backend;

import java.io.File;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.Statement;

public class DatabaseSeeder {
    public static void main(String[] args) {
        String url = "jdbc:postgresql://localhost:5432/feedback_survey";
        String user = "postgres";
        String password = "admin123";
        
        // Find seed_data.sql in the parent directory or current directory
        String seedFilePath = "seed_data.sql";
        if (!new File(seedFilePath).exists()) {
            seedFilePath = "../seed_data.sql";
        }

        try {
            System.out.println("Reading seed file from: " + new File(seedFilePath).getAbsolutePath());
            String sql = new String(Files.readAllBytes(Paths.get(seedFilePath)));
            
            System.out.println("Connecting to PostgreSQL database at " + url + "...");
            try (Connection conn = DriverManager.getConnection(url, user, password);
                 Statement stmt = conn.createStatement()) {
                
                System.out.println("Executing SQL seed queries (this will truncate and repopulate tables)...");
                stmt.execute(sql);
                System.out.println("=================================================");
                System.out.println(" SUCCESS: Database successfully seeded!");
                System.out.println("=================================================");
            }
        } catch (Exception e) {
            System.err.println("ERROR: Seeding failed: " + e.getMessage());
            e.printStackTrace();
        }
    }
}
