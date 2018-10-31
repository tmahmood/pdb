package org.di.participantdb.usertypedetect;

import com.querydsl.core.types.dsl.BooleanExpression;
import org.di.participantdb.Approvals;
import org.di.participantdb.UserTypeDetect;
import org.di.participantdb.models.Participant;
import org.di.participantdb.models.QParticipant;

import java.util.List;
import java.util.Set;

public class RegionalCoordinatorUser implements UserTypeDetect {


    private QParticipant qParticipant = QParticipant.participant;
    private Set<String> authorities;

    public RegionalCoordinatorUser(Set<String> authorities) {
        this.authorities = authorities;
    }

    @Override
    public void listingCondition(List<BooleanExpression> conditionList, boolean pending, BooleanExpression userEqualsTo) {
        String userLocation = authorities.stream().filter(authority -> authority.startsWith("ROLE_ENTRY_"))
                .findFirst()
                .orElse("ROLE_ENTRY_DHAK");
        BooleanExpression userWithRole = qParticipant.region.contains(userLocation);
        if (pending) {
            userWithRole.and(
                    qParticipant.approvalStatus.eq(Approvals.NEW)
                            .or(qParticipant.approvalStatus.eq(Approvals.REJECTED))
                            .or(qParticipant.approvalStatus.eq(Approvals.REVISED))
            );
        }
        conditionList.add(userWithRole);
    }

    @Override
    public boolean canApprove(Participant participant) {
        return authorities.contains(participant.getRegion());
    }

    @Override
    public int getApprovalLevel() {
        return Approvals.REGIONAL;
    }
}
