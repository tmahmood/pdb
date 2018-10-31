package org.di.participantdb.usertypedetect;

import com.querydsl.core.types.dsl.BooleanExpression;
import org.di.participantdb.Approvals;
import org.di.participantdb.UserTypeDetect;
import org.di.participantdb.models.Participant;
import org.di.participantdb.models.QParticipant;

import java.util.List;
import java.util.Set;

public class DataEntryUser implements UserTypeDetect {

    private QParticipant qParticipant = QParticipant.participant;
    private Set<String> authorities;

    public DataEntryUser(Set<String> authorities) {
        this.authorities = authorities;
    }


    public void listingCondition(List<BooleanExpression> conditionList, boolean pending, BooleanExpression userEqualsTo) {
        BooleanExpression isPending = qParticipant.approvalStatus.lt(Approvals.REGIONAL);
        if (pending) {
            conditionList.add(isPending.and(userEqualsTo));
        } else {
            conditionList.add(userEqualsTo);
        }
    }

    @Override
    public boolean canApprove(Participant participant) {
        return false;
    }

    @Override
    public int getApprovalLevel() {
        return -1;
    }
}
