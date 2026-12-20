package com.hackmate.backend.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.util.UriComponentsBuilder;

import java.net.URI;
import java.util.Map;

@Service
public class HackathonService {

    @Value("${brabble.api.url}")
    private String apiUrl;

    @Value("${brabble.api.key}")
    private String apiKey;

    private final RestClient restClient;

    public HackathonService(RestClient.Builder builder) {
        this.restClient = builder.build();
    }

    public Map<String, Object> getHackathons(
            String search,
            String platform,
            String mode,
            Boolean free,
            Integer limit) {

        UriComponentsBuilder uriBuilder =
                UriComponentsBuilder.fromUriString(apiUrl)
                        .queryParam("hub", "hackathons")
                        .queryParam("limit", limit == null ? 50 : limit);

        if (search != null && !search.isBlank()) {
            uriBuilder.queryParam("q", search);
        }

        if (platform != null && !platform.isBlank()) {
            uriBuilder.queryParam("platform", platform);
        }

        if (mode != null && !mode.isBlank()) {
            uriBuilder.queryParam("mode", mode);
        }

        if (free != null) {
            uriBuilder.queryParam("free", free);
        }

        URI uri = uriBuilder.build().encode().toUri();

        return restClient.get()
                .uri(uri)
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + apiKey)
                .accept(MediaType.APPLICATION_JSON)
                .retrieve()
                .body(Map.class);
    }
}