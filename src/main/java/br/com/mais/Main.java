package br.com.mais;

import static spark.Spark.get;
import static spark.Spark.port;
import static spark.Spark.redirect;
import static spark.Spark.staticFiles;

import java.io.IOException;
import java.io.InputStream;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.Map;

public class Main {
    private static final int SERVER_PORT = 8080;
    private static final String WHATSAPP_NUMBER = "5531999999999";
    private static final String DEFAULT_WHATSAPP_MESSAGE_KEY = "plano";
    private static final Map<String, String> WHATSAPP_MESSAGES = Map.of(
            "plano", "Olá! Quero receber meu plano de renda extra personalizado. Pode me ajudar?",
            "duvida", "Olá! Tenho uma dúvida sobre o plano de renda extra.",
            "assinatura", "Olá! Quero saber mais sobre a assinatura do Mais."
    );

    public static void main(String[] args) {
        port(SERVER_PORT);
        staticFiles.location("/public");

        get("/", (request, response) -> renderHtml(response, "public/index.html"));
        get("/termos-privacidade", (request, response) -> renderHtml(response, "public/termos-privacidade.html"));

        get("/api/status", (request, response) -> {
            response.type("application/json; charset=utf-8");
            return "{\"status\":\"online\",\"service\":\"mais\"}";
        });

        get("/api/whatsapp-link", (request, response) -> {
            String messageKey = request.queryParams("message");
            if (messageKey == null || messageKey.isBlank()) {
                messageKey = DEFAULT_WHATSAPP_MESSAGE_KEY;
            }

            String message = WHATSAPP_MESSAGES.getOrDefault(
                    messageKey,
                    WHATSAPP_MESSAGES.get(DEFAULT_WHATSAPP_MESSAGE_KEY)
            );

            response.type("application/json; charset=utf-8");
            return "{\"url\":\"" + buildWhatsAppUrl(message) + "\"}";
        });

        redirect.get("/landing_renda_extra.html", "/");
        redirect.get("/landing_renda_extra%20(3).html", "/");
        redirect.get("/landing_renda_extra (3).html", "/");
    }

    private static String renderHtml(spark.Response response, String resourcePath) throws IOException {
        response.type("text/html; charset=utf-8");

        try (InputStream inputStream = Main.class.getClassLoader().getResourceAsStream(resourcePath)) {
            if (inputStream == null) {
                response.status(404);
                return "Página não encontrada";
            }

            return new String(inputStream.readAllBytes(), StandardCharsets.UTF_8);
        }
    }

    private static String buildWhatsAppUrl(String message) {
        return "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encode(message);
    }

    private static String encode(String value) {
        return URLEncoder.encode(value, StandardCharsets.UTF_8).replace("+", "%20");
    }
}
