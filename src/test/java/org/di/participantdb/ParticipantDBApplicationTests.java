package org.di.participantdb;


import org.di.participantdb.usertypedetect.DataEntryUser;
import org.di.participantdb.usertypedetect.ManagerUser;
import org.di.participantdb.usertypedetect.RegionalCoordinatorUser;
import org.di.participantdb.usertypedetect.TeamLeaderUser;
import org.junit.Assert;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.junit4.SpringRunner;
import org.springframework.web.context.WebApplicationContext;

import javax.xml.crypto.Data;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.Stream;


@RunWith(SpringRunner.class)
@SpringBootTest
public class ParticipantDBApplicationTests {

    @Autowired
    private WebApplicationContext webApplicationContext;

	@Test
	public void contextLoads() {
	}

    @Test
    public void UserIsManagerTest() {
        Set<String> authorities = Stream.of("ROLE_MANAGER", "ROLE_ADMIN", "ROLE_DIRECTOR").collect(Collectors.toSet());
        Assert.assertEquals(UserTypeDetect.findUserType(authorities).getClass(), ManagerUser.class);
    }

    @Test
    public void UserIsTeamLeaderTest() {
        Set<String> authorities = Stream.of("ROLE_PARTICIPANT_TEAM_APPROVAL").collect(Collectors.toSet());
        Assert.assertEquals(UserTypeDetect.findUserType(authorities).getClass(), TeamLeaderUser.class);
    }

    @Test
    public void UserIsDataEntry() {
        Set<String> authorities = Stream.of("ROLE_DATA_ENTRY").collect(Collectors.toSet());
        Assert.assertEquals(UserTypeDetect.findUserType(authorities).getClass(), DataEntryUser.class);
    }

    @Test
    public void UserIsRegionalCoordinator() {

        Set<String> authorities = Stream.of("ROLE_APPROVAL_STAGE_1", "ROLE_APPROVAL_STAGE_2").collect(Collectors.toSet());
        Assert.assertEquals(UserTypeDetect.findUserType(authorities).getClass(), RegionalCoordinatorUser.class);
    }
}
