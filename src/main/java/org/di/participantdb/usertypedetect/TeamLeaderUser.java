package org.di.participantdb.usertypedetect;

import com.querydsl.core.types.dsl.BooleanExpression;
import org.di.participantdb.Approvals;
import org.di.participantdb.UserTypeDetect;
import org.di.participantdb.models.Participant;
import org.di.participantdb.models.QParticipant;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;

public class TeamLeaderUser implements UserTypeDetect {


    private QParticipant qParticipant = QParticipant.participant;
    private Set<String> authorities;

    public TeamLeaderUser(Set<String> authorities) {
        this.authorities = authorities;
    }

    @Override
    public void listingCondition(List<BooleanExpression> conditionList, boolean pending, BooleanExpression userEqualsTo) {
        String userRole = null;
        for (String role : authorities) {
            if (role.startsWith("ROLE_TEAM_")) {
                userRole = role;
                break;
            }
        }
        if (userRole == null) {
            conditionList.add(userEqualsTo);
        } else {
            BooleanExpression ifBelongsToTeam = qParticipant.roleName.eq(userRole);
            if (pending) {
                BooleanExpression isNotRejected = qParticipant.approvalStatus.eq(Approvals.REGIONAL);
                conditionList.add(ifBelongsToTeam.and(isNotRejected));
            } else {
                conditionList.add(ifBelongsToTeam);
            }
        }
    }

    @Override
    public boolean canApprove(Participant participant) {
        return authorities.contains(participant.getRoleName());
    }

    @Override
    public int getApprovalLevel() {
        return Approvals.TEAM;
    }
}
