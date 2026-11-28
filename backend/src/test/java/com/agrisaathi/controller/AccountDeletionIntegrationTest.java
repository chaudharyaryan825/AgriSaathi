package com.agrisaathi.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Right to erasure: after DELETE /api/users/me the account and its data are gone. */
@SpringBootTest
@AutoConfigureMockMvc
class AccountDeletionIntegrationTest {

    @Autowired
    private MockMvc mockMvc;
    private final ObjectMapper mapper = new ObjectMapper();

    @Test
    void deletingTheAccountRemovesItAndLoginNoLongerWorks() throws Exception {
        String phone = "9770001234";
        String reg = "{\"name\":\"Delete Me\",\"phone\":\"" + phone + "\",\"password\":\"test1234\"}";
        String response = mockMvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON).content(reg))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        String token = mapper.readTree(response).get("token").asText();

        String profile = """
                {"name":"Delete Me",
                 "location":{"state":"Uttar Pradesh","district":"Bareilly","city":"Bareilly"},
                 "landAcres":2.0,"landAreaRaw":"2","landUnit":"acre","soilType":"Loamy","waterLevel":"good",
                 "irrigationSource":"Borewell","pastCrops":["Wheat"]}""";
        mockMvc.perform(post("/api/users").header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON).content(profile)).andExpect(status().isOk());

        mockMvc.perform(delete("/api/users/me").header("Authorization", "Bearer " + token)).andExpect(status().isOk());

        mockMvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content("{\"phone\":\"" + phone + "\",\"password\":\"test1234\"}")).andExpect(status().is4xxClientError());
    }

    @Test
    void deleteRequiresLogin() throws Exception {
        mockMvc.perform(delete("/api/users/me")).andExpect(status().is4xxClientError());
    }
}
