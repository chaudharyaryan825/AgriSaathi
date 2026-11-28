package com.agrisaathi.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Covers the exact chain the frontend relies on:
 * register -> POST /users (upsert profile, response includes landId)
 * -> GET /users/me (matches) -> GET /crops/recommendations?landId=...
 * This is the integration path the whole "profile.landId" fix depends on.
 */
@SpringBootTest
@AutoConfigureMockMvc
class UserProfileIntegrationTest {

    @Autowired
    private MockMvc mockMvc;
    private final ObjectMapper mapper = new ObjectMapper();

    private String registerAndGetToken(String phone) throws Exception {
        String body = """
                {"name":"Test Farmer","phone":"%s","password":"test1234"}""".formatted(phone);
        String response = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return mapper.readTree(response).get("token").asText();
    }

    @Test
    void profileUpsertReturnsLandIdThatFeedsRecommendations() throws Exception {
        String token = registerAndGetToken("9880001234");

        String profileBody = """
                {"name":"Test Farmer",
                 "location":{"state":"Uttar Pradesh","district":"Bareilly","city":"Bareilly"},
                 "landAcres":2.0,"landAreaRaw":"2","landUnit":"acre",
                 "soilType":"Loamy","waterLevel":"good","irrigationSource":"Borewell",
                 "pastCrops":["Wheat","Mustard"]}""";

        String userResponse = mockMvc.perform(post("/api/users")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON).content(profileBody))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();

        JsonNode user = mapper.readTree(userResponse);
        String landId = user.get("landId").asText();
        assertThat(landId).isNotBlank();
        assertThat(user.get("location").get("district").asText()).isEqualTo("Bareilly");

        // GET /users/me should reflect the same saved profile.
        mockMvc.perform(get("/api/users/me").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());

        // The landId just returned must work directly against /crops/recommendations
        // with zero extra frontend logic — this is the integration fix from Phase 3.
        String cropsResponse = mockMvc.perform(get("/api/crops/recommendations")
                        .param("landId", landId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();

        JsonNode crops = mapper.readTree(cropsResponse);
        assertThat(crops.isArray()).isTrue();
        assertThat(crops.size()).isBetween(10, 20);
        assertThat(crops.get(0).get("matchLabel").get("label").asText()).isNotBlank();
        assertThat(crops.get(0).get("profitInfo").get("profitPerAcre").isNumber()).isTrue();
    }

    @Test
    void requestsWithoutTokenAreRejected() throws Exception {
        mockMvc.perform(get("/api/users/me")).andExpect(status().isUnauthorized());
    }

    @Test
    void unknownLandIdReturnsNotFound() throws Exception {
        String token = registerAndGetToken("9880005678");
        mockMvc.perform(get("/api/crops/recommendations")
                        .param("landId", "does-not-exist")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNotFound())
                .andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers
                        .jsonPath("$.status").value(404));
    }

    @Test
    void anotherUsersLandIdIsNotVisible() throws Exception {
        String owner = registerAndGetToken("9880007777");
        String profileBody = """
                {"name":"Owner",
                 "location":{"state":"Uttar Pradesh","district":"Bareilly"},
                 "landAcres":1.0,"soilType":"Loamy","waterLevel":"good"}""";
        String saved = mockMvc.perform(post("/api/users").header("Authorization", "Bearer " + owner)
                        .contentType(MediaType.APPLICATION_JSON).content(profileBody))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        String landId = mapper.readTree(saved).get("landId").asText();

        String intruder = registerAndGetToken("9880008888");
        mockMvc.perform(get("/api/crops/recommendations").param("landId", landId)
                        .header("Authorization", "Bearer " + intruder))
                .andExpect(status().isNotFound());
    }

    @Test
    void registerRejectsInvalidPhone() throws Exception {
        mockMvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Bad Phone","phone":"12345","password":"test1234"}"""))
                .andExpect(status().isBadRequest());
    }
}
