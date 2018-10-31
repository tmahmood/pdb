package org.di.participantdb.usertypedetect;

import com.querydsl.core.types.dsl.BooleanExpression;
import org.di.participantdb.Approvals;
import org.di.participantdb.UserTypeDetect;
import org.di.participantdb.models.Participant;
import org.di.participantdb.models.QParticipant;

import java.util.List;
import java.util.Set;

public class ManagerUser implements UserTypeDetect {


    private QParticipant qParticipant = QParticipant.participant;
    private Set<String> authorities;

    public ManagerUser(Set<String> authorities) {
        this.authorities = authorities;
    }

    public void listingCondition(List<BooleanExpression> conditionList, boolean pending, BooleanExpression userEqualsTo) {
        if (pending) {
            conditionList.add(qParticipant.approvalStatus.eq(Approvals.TEAM));
        }
    }

    @Override
    public boolean canApprove(Participant participant) {
        return participant.getApprovalStatus() == Approvals.TEAM;
    }

    @Override
    public int getApprovalLevel() {
        return Approvals.FINAL;
    }
}
