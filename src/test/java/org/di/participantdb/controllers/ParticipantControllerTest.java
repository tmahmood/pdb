package org.di.participantdb.controllers;

import org.junit.jupiter.api.Test;
import org.junit.runner.RunWith;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.junit4.SpringRunner;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.context.WebApplicationContext;

import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultHandlers.print;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@RunWith(SpringRunner.class)
@SpringBootTest
@AutoConfigureMockMvc
class ParticipantControllerTest {

    @Autowired
    WebApplicationContext context;
    @Autowired
    private MockMvc mvc;

    @WithMockUser(authorities = {"ROLE_MANAGER", "ROLE_USER"})
    @Test
    void fromTrash() throws Exception {
        mvc.perform(
                get("/api/participants/trash")
                        .contentType(MediaType.APPLICATION_JSON)
        )
                .andExpect(status().isOk())
                .andExpect(jsonPath("$._embedded.participants[0].id", is(18800)));
    }

    @WithMockUser(authorities = {"ROLE_MANAGER", "ROLE_USER"})
    @Test
    void findingByEventName() throws Exception {
        mvc.perform(
                get("/api/participants/?search=Issue&page=0&size=100")
                        .contentType(MediaType.APPLICATION_JSON)
        )
                .andExpect(status().isOk())
                .andExpect(jsonPath("$._embedded.participants", hasSize(1)));
    }

    @WithMockUser(authorities = {"ROLE_MANAGER", "ROLE_USER"})
    @Test
    void findingByPhone() throws Exception {
        mvc.perform(
                get("/api/participants/?search=01737854552&page=0&size=100")
                        .contentType(MediaType.APPLICATION_JSON)
        )
                .andExpect(status().isOk())
                .andExpect(jsonPath("$._embedded.participants[0].id", is(1831)))
                .andExpect(jsonPath("$._embedded.participants", hasSize(1)));
    }

    @WithMockUser(authorities = {"ROLE_ENTRY_BARI", "ROLE_USER"}, username = "region_bari")
    @Test
    void findingByNamePartAnywhereUserRestricted() throws Exception {
        mvc.perform(
                get("/api/participants/?search=akber&page=0&size=100")
                        .contentType(MediaType.APPLICATION_JSON)
        )
                .andExpect(status().isOk())
                .andDo(print())
                .andExpect(jsonPath("$._embedded.participants[0].id", is(1786)))
                .andExpect(jsonPath("$._embedded.participants", hasSize(1)));
    }
}