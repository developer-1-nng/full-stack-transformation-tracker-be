package com.navdeep.planner;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.httpBasic;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

@SpringBootTest(properties = {
    "planner.password=test-password",
    "spring.datasource.url=jdbc:h2:mem:planner-test",
    "spring.jpa.hibernate.ddl-auto=create-drop"
})
class ProgressControllerTest {

    @Autowired
    WebApplicationContext context;

    MockMvc mvc;

    @BeforeEach
    void setUp() {
        mvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
    }

    @Test
    void anonymousRequestsAreRejected() throws Exception {
        mvc.perform(get("/api/progress")).andExpect(status().isUnauthorized());
    }

    @Test
    void emptyThenSaveThenRead() throws Exception {
        var login = httpBasic("me", "test-password");

        mvc.perform(get("/api/progress").with(login)).andExpect(status().isNoContent());

        mvc.perform(put("/api/progress").with(login)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"updated\":1}"))
            .andExpect(status().isNoContent());

        mvc.perform(get("/api/progress").with(login))
            .andExpect(status().isOk())
            .andExpect(content().string("{\"updated\":1}"));
    }

    @Test
    void rejectsBodyThatIsNotAJsonObject() throws Exception {
        mvc.perform(put("/api/progress").with(httpBasic("me", "test-password"))
                .contentType(MediaType.APPLICATION_JSON)
                .content("not json"))
            .andExpect(status().isBadRequest());
    }
}
