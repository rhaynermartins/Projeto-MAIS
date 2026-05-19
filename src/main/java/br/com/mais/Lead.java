package br.com.mais;

import java.time.Instant;
import java.util.UUID;

public class Lead {
    private final String id;
    private final String createdAt;
    private final String name;
    private final String email;
    private final String whatsapp;
    private final String profession;
    private final String freeTime;
    private final String incomeGoal;
    private final String triedBefore;
    private final String mainDifficulty;
    private final String preferredContact;
    private final String summary;

    private Lead(String name, String email, String whatsapp, String profession, String freeTime,
                 String incomeGoal, String triedBefore, String mainDifficulty, String preferredContact,
                 String summary) {
        this.id = UUID.randomUUID().toString();
        this.createdAt = Instant.now().toString();
        this.name = name;
        this.email = email;
        this.whatsapp = whatsapp;
        this.profession = profession;
        this.freeTime = freeTime;
        this.incomeGoal = incomeGoal;
        this.triedBefore = triedBefore;
        this.mainDifficulty = mainDifficulty;
        this.preferredContact = preferredContact;
        this.summary = summary;
    }

    public static Lead fromJson(String json) {
        return new Lead(
                read(json, "name"),
                read(json, "email"),
                read(json, "whatsapp"),
                read(json, "profession"),
                read(json, "freeTime"),
                read(json, "incomeGoal"),
                read(json, "triedBefore"),
                read(json, "mainDifficulty"),
                read(json, "preferredContact"),
                read(json, "summary")
        );
    }

    public String toJson() {
        return "{"
                + field("id", id) + ","
                + field("createdAt", createdAt) + ","
                + field("name", name) + ","
                + field("email", email) + ","
                + field("whatsapp", whatsapp) + ","
                + field("profession", profession) + ","
                + field("freeTime", freeTime) + ","
                + field("incomeGoal", incomeGoal) + ","
                + field("triedBefore", triedBefore) + ","
                + field("mainDifficulty", mainDifficulty) + ","
                + field("preferredContact", preferredContact) + ","
                + field("summary", summary)
                + "}";
    }

    private static String read(String json, String key) {
        if (json == null || json.isBlank()) {
            return "";
        }

        String token = "\"" + key + "\"";
        int keyIndex = json.indexOf(token);
        if (keyIndex < 0) {
            return "";
        }

        int colonIndex = json.indexOf(":", keyIndex + token.length());
        if (colonIndex < 0) {
            return "";
        }

        int valueStart = json.indexOf("\"", colonIndex + 1);
        if (valueStart < 0) {
            return "";
        }

        StringBuilder value = new StringBuilder();
        boolean escaping = false;
        for (int i = valueStart + 1; i < json.length(); i++) {
            char current = json.charAt(i);
            if (escaping) {
                value.append(decodeEscape(current));
                escaping = false;
            } else if (current == '\\') {
                escaping = true;
            } else if (current == '"') {
                break;
            } else {
                value.append(current);
            }
        }

        return value.toString().trim();
    }

    private static char decodeEscape(char current) {
        return switch (current) {
            case 'n' -> '\n';
            case 'r' -> '\r';
            case 't' -> '\t';
            case '"' -> '"';
            case '\\' -> '\\';
            default -> current;
        };
    }

    private static String field(String key, String value) {
        return "\"" + key + "\":\"" + escape(value) + "\"";
    }

    private static String escape(String value) {
        if (value == null) {
            return "";
        }

        return value
                .replace("\\", "\\\\")
                .replace("\"", "\\\"")
                .replace("\n", "\\n")
                .replace("\r", "\\r")
                .replace("\t", "\\t");
    }
}
