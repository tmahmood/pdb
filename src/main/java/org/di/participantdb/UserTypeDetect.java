package org.di.participantdb;

import com.querydsl.core.types.dsl.BooleanExpression;
import org.di.participantdb.models.Participant;
import org.di.participantdb.models.QParticipant;
import org.di.participantdb.usertypedetect.DataEntryUser;
import org.di.participantdb.usertypedetect.ManagerUser;
import org.di.participantdb.usertypedetect.RegionalCoordinatorUser;
import org.di.participantdb.usertypedetect.TeamLeaderUser;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;

public interface UserTypeDetect {

    static UserTypeDetect findUserType(Set<String> authorities) {
        if ((authorities.contains("ROLE_MANAGER")
                || authorities.contains("ROLE_ADMIN")
                || authorities.contains("ROLE_DIRECTOR"))) {
            return new ManagerUser(authorities);
        }
        if (authorities.contains("ROLE_PARTICIPANT_TEAM_APPROVAL")) {
            return new TeamLeaderUser(authorities);
        }
        if (authorities.contains("ROLE_APPROVAL_STAGE_1") || authorities.contains("ROLE_APPROVAL_STAGE_2")) {
            System.out.println("REGIONAL_USER");
            return new RegionalCoordinatorUser(authorities);
        }
        return new DataEntryUser(authorities);
    }

    void listingCondition(List<BooleanExpression> conditionList, boolean pending, BooleanExpression userEqualsTo);

    boolean canApprove(Participant participant);

    int getApprovalLevel();
}

