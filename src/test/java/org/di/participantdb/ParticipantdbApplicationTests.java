package org.di.participantdb;



import io.restassured.RestAssured;
import io.restassured.authentication.CertificateAuthSettings;
import io.restassured.authentication.FormAuthConfig;
import io.restassured.builder.RequestSpecBuilder;
import io.restassured.builder.ResponseSpecBuilder;
import io.restassured.config.RestAssuredConfig;
import io.restassured.config.SSLConfig;
import io.restassured.filter.session.SessionFilter;
import io.restassured.response.Response;
import io.restassured.specification.RequestSpecification;
import io.restassured.specification.ResponseSpecification;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.mock.http.MockHttpOutputMessage;
import org.springframework.test.context.junit4.SpringRunner;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.context.WebApplicationContext;
import static org.hamcrest.Matchers.*;
import static org.junit.Assert.*;
import static org.junit.Assert.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.springframework.test.web.servlet.setup.MockMvcBuilders.*;




@RunWith(SpringRunner.class)
@SpringBootTest
public class ParticipantdbApplicationTests {


    private MockMvc mockMvc;


    @Before
    public void setup() throws Exception {
        this.mockMvc = webAppContextSetup(webApplicationContext).build();
    }


    @Autowired
    private WebApplicationContext webApplicationContext;

	@Test
	public void contextLoads() {
	}
    
    //@Test
    //public void storeInformation() throws Exception {
    //    RestAssured.baseURI = "https://localhost:8094/";
    //    RestAssured.useRelaxedHTTPSValidation();
    //    SessionFilter sessionFilter = new SessionFilter();
    //    RestAssured.enableLoggingOfRequestAndResponseIfValidationFails();
    //    RestAssured.given()
    //           .log().all()
    //           .filter(sessionFilter)
    //           .formParam("username", "admin")
    //           .formParam("password", "admin")
    //           .formParam("submit", "Login")
    //       .when()
    //           .post("/login")
    //       .then()
    //           .statusCode(302);
    //    RestAssured.given()
    //        .log().all()
    //        .filter(sessionFilter)
    //        .get("/pdb/user")
    //        .then()
    //        .body("name", equalTo("admin"));
    //}
}
