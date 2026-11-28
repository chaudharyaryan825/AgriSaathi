package com.agrisaathi.controller;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;
import com.agrisaathi.util.JwtService;
import org.junit.jupiter.api.BeforeEach;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class MandiControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JwtService jwtService;

    /** Mandi endpoints need a login (they spend the server's data.gov.in quota). */
    private String bearer;

    @BeforeEach
    void token() {
        bearer = "Bearer " + jwtService.generateToken("9000000001", "test-user");
    }

    @Test
    void knownDistrictReturnsSeededMandis() throws Exception {
        mockMvc.perform(get("/api/mandi/prices").header("Authorization", bearer).param("crop", "Wheat").param("district", "Bareilly"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$[0].mandiName").isNotEmpty())
                .andExpect(jsonPath("$[0].distanceKm").isNumber());
    }

    @Test
    void unknownDistrictReturnsEmptyListNotFabricatedData() throws Exception {
        mockMvc.perform(get("/api/mandi/prices").header("Authorization", bearer).param("crop", "Wheat").param("district", "Atlantis"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$").isEmpty());
    }

    @Test
    void missingRequiredParamReturnsBadRequest() throws Exception {
        mockMvc.perform(get("/api/mandi/prices").header("Authorization", bearer).param("crop", "Wheat"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));
    }

    @Test
    void withoutTokenIsUnauthorizedWithJsonBody() throws Exception {
        mockMvc.perform(get("/api/mandi/prices").param("crop", "Wheat").param("district", "Bareilly"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401));
    }
}
