package org.di.participantdb.controllers;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.google.common.io.BaseEncoding;
import com.querydsl.core.types.dsl.*;
import org.di.participantdb.enums.Gender;
import org.di.participantdb.models.QParticipant;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.AuthorityUtils;

import javax.persistence.EntityManager;
import javax.persistence.PersistenceContext;
import java.io.IOException;
import java.security.Principal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.*;

public class ParticipantControllerBase {

    @PersistenceContext
    private EntityManager em;

    private Optional<BooleanExpression> getFiltering(Optional<String> filter, QParticipant qparticipant) throws IOException {
        // filtering
        // we receive filtering data as json
        // {
        //      "events": [
        //                  { "value": "Some event name" }
        //      ]
        // }

        if (!filter.isPresent()) {
            return Optional.empty();
        }
        String filterData = new String(BaseEncoding.base64().decode(filter.get()), "UTF-8");
        ObjectMapper mapper = new ObjectMapper();
        JsonNode actualObj = mapper.readTree(filterData);
        List<BooleanExpression> queries = new ArrayList<>();
        if (actualObj == null) {
            return Optional.empty();
        }
        buildQueryForGroup(actualObj, "events", qparticipant.event.eventName).ifPresent(queries::add);
        buildQueryForGroup(actualObj, "userName", qparticipant.userName).ifPresent(queries::add);
        buildQueryForGroup(actualObj, "teams", qparticipant.roleName).ifPresent(queries::add);
        buildQueryForGroup(actualObj, "committees", qparticipant.committee.name).ifPresent(queries::add);
        buildQueryForGroup(actualObj, "organizations", qparticipant.organization.name).ifPresent(queries::add);
        buildQueryForGroup(actualObj, "divisions", qparticipant.division.id).ifPresent(queries::add);
        buildQueryForGroup(actualObj, "districts", qparticipant.district.id).ifPresent(queries::add);
        buildQueryForDate(actualObj, qparticipant.event.eventDate).ifPresent(queries::add);
        buildQueryForGroup(actualObj, "gender", qparticipant.gender).ifPresent(queries::add);
        buildQueryForGroup(actualObj, qparticipant.approvalStatus).ifPresent(queries::add);
        findByPhoneNumber(actualObj, qparticipant).ifPresent(queries::add);
        Optional<BooleanExpression> finalQuery = Optional.empty();
        for (BooleanExpression _query : queries) {
            finalQuery = Optional.ofNullable(finalQuery.map(q -> q.and(_query)).orElse(_query));
        }
        return finalQuery;
    }

    private Optional<BooleanExpression> buildQueryForGroup(JsonNode actualObj, String filterKey, NumberPath<Long> numVal) {
        Optional<BooleanExpression> _query = Optional.empty();
        for (final JsonNode objNode : actualObj.path(filterKey).findValues("value")) {
            BooleanExpression q = numVal.eq(
                    objNode.asLong()
            );
            _query = appendToExistingQuery(_query, q);
        }
        return _query;
    }

    private Optional<BooleanExpression> buildQueryForGroup(JsonNode actualObj, NumberPath<Integer> approvalStatus) {
        Optional<BooleanExpression> _query = Optional.empty();
        for (final JsonNode objNode : actualObj.path("approvalStatus").findValues("value")) {
            BooleanExpression q = approvalStatus.eq(
                    objNode.asInt()
            );
            _query = appendToExistingQuery(_query, q);
        }
        return _query;
    }

    Optional<BooleanExpression> findByPhoneNumber(JsonNode actualObj, QParticipant qParticipant) {
        JsonNode phoneObj = actualObj.path("phone");
        if (phoneObj!= null)  {
            if (phoneObj.asText() != "") {
                return Optional.of(qParticipant.phone.like("%" + phoneObj.asText() + "%"));
            }
        }
        return Optional.empty();
    }

    private Optional<BooleanExpression> buildQueryForGroup(JsonNode actualObj, String filterKey, EnumPath<Gender> colPath) {
        Optional<BooleanExpression> _query = Optional.empty();
        for (final JsonNode objNode : actualObj.path(filterKey).findValues("value")) {
            BooleanExpression q = colPath.eq(Gender.valueOf(objNode.asText()));
            _query = appendToExistingQuery(_query, q);
        }
        return _query;
    }

    Optional<Long> getDateFromString(JsonNode actualObj, String field) {
        try {
            String obj = actualObj.findValue(field).asText();
            return Optional.of(Long.parseLong(obj));
        } catch(NullPointerException | NumberFormatException ignored) {
        }
        return Optional.empty();
    }

    private Optional<BooleanExpression> buildQueryForDate(JsonNode actualObj, DateTimePath<Date> colPath) {
        Optional<Long> startDate = getDateFromString(actualObj, "eventDateStart");
        Optional<Long> endDate = getDateFromString(actualObj, "eventDateEnd");
        if (!(startDate.isPresent() || endDate.isPresent())) {
            return Optional.empty();
        }
        BooleanExpression q;
        if (startDate.isPresent() && endDate.isPresent()) {
            LocalDate ed = Instant.ofEpochMilli(endDate.get()).atZone(ZoneId.systemDefault()).toLocalDate();
            Date aDayLater = Date.from(
                    ed.plusDays(2)
                            .atStartOfDay(ZoneId.systemDefault())
                            .toInstant()
            );
            q = colPath.goe(new Date(startDate.get()))
                    .and(colPath.loe(aDayLater));
        } else if(startDate.isPresent()) {
            // some reason eq does not work, so we do some date
            // calculation using localdate and convert it to date
            LocalDate sd = Instant.ofEpochMilli(startDate.get()).atZone(ZoneId.systemDefault()).toLocalDate();
            Date aDayBefore = Date.from(
                    sd.atStartOfDay(ZoneId.systemDefault())
                            .toInstant()
            );
            Date aDayLater = Date.from(
                    sd.plusDays(2)
                            .atStartOfDay(ZoneId.systemDefault())
                            .toInstant()
            );
            q = colPath.between(aDayBefore, aDayLater);
        } else if(endDate.isPresent()) {
            q = colPath.loe(new Date(endDate.get()));
        } else {
            return Optional.empty();
        }
        return Optional.of(q);
    }

    private Optional<BooleanExpression> buildQueryForGroup(JsonNode actualObj, String filterKey, StringPath colPath) {
        Optional<BooleanExpression> _query = Optional.empty();
        for (final JsonNode objNode : actualObj.path(filterKey).findValues("value")) {
            BooleanExpression q = colPath.eq(
                    objNode.asText()
            );
            _query = appendToExistingQuery(_query, q);
        }
        return _query;
    }

    private Optional<BooleanExpression> appendToExistingQuery(Optional<BooleanExpression> query, BooleanExpression q) {
        query = query.map(booleanExpression -> Optional.of(booleanExpression.or(q))).orElseGet(() -> Optional.of(q));
        return query;
    }

    private BooleanExpression getSearchCondition(String keyword) {
        QParticipant qParticipant = QParticipant.participant;
        return qParticipant.name.likeIgnoreCase("%" + keyword.toLowerCase() + "%")
                .or(qParticipant.event.eventName.likeIgnoreCase("%" + keyword.toLowerCase() + "%"))
                .or(qParticipant.party.name.likeIgnoreCase("%" + keyword.toLowerCase() + "%"))
                .or(qParticipant.phone.likeIgnoreCase("%" + keyword.toLowerCase() + "%"))
                .or(qParticipant.division.name.likeIgnoreCase("%" + keyword.toLowerCase() + "%"))
                .or(qParticipant.district.name.likeIgnoreCase("%" + keyword.toLowerCase() + "%"))
                .or(qParticipant.instituteName.likeIgnoreCase("%" + keyword.toLowerCase() + "%"))
                .or(qParticipant.organization.name.likeIgnoreCase("%" + keyword.toLowerCase() + "%"))
                .or(qParticipant.committee.name.likeIgnoreCase("%" + keyword.toLowerCase() + "%"))
                .or(qParticipant.designation.name.likeIgnoreCase("%" + keyword.toLowerCase() + "%"))
                ;
    }

    Optional<BooleanExpression> getResponseEntity(Principal user, Optional<String> filter, boolean pending, boolean isDeleted, Optional<String> search) {
        Set<String> authorities = getAuthorities(user);
        QParticipant qparticipant = QParticipant.participant;
        List<BooleanExpression> conditionList = new ArrayList<>();
        try {
            Optional<BooleanExpression> tmp = getFiltering(filter, qparticipant);
            tmp.ifPresent(conditionList::add);
        } catch(Exception e){
            e.printStackTrace();
        }
        BooleanExpression userEqualsTo = qparticipant.userName.eq(user.getName());
        BooleanExpression checkDeleted = qparticipant.deleted.isFalse();
        if (isDeleted)  {
            checkDeleted = qparticipant.deleted.isTrue();
        }
        conditionList.add(checkDeleted);
        whenUserIsManager(conditionList, authorities, pending, qparticipant);
        whenUserIsTeamLeader(conditionList, authorities, pending, qparticipant, userEqualsTo);
        whenUserIsWYC(conditionList, authorities, pending, qparticipant);
        whenUserIsDataEntry(conditionList, authorities, pending, qparticipant, userEqualsTo);
        Optional<BooleanExpression> conditions = Optional.empty();
        for (BooleanExpression _query : conditionList) {
            conditions = Optional.ofNullable(conditions.map(q -> q.and(_query)).orElse(_query));
        }
        return conditions;
    }

    private void whenUserIsWYC(List<BooleanExpression> conditionList, Set<String> authorities,
                               boolean pending, QParticipant qparticipant) {
        if(!userIsaWYC(authorities)) {
            return;
        }
        // now only find the participants belonging to this region
        // check which users belongs to this users region
        String userLocation = getRegionFromAuthority(authorities);
        BooleanExpression userWithRole = qparticipant.region.contains(userLocation);
        if (pending) {
            userWithRole.and(
                    qparticipant.approvalStatus.eq(Approvals.NEW)
                            .or(qparticipant.approvalStatus.eq(Approvals.REJECTED))
                            .or(qparticipant.approvalStatus.eq(Approvals.REVISED))
            );
        }
        conditionList.add(userWithRole);
    }

    String getRegionFromAuthority(Set<String> authorities) {
        return authorities.stream().filter(authority -> authority.startsWith("ROLE_ENTRY_")).findFirst().orElse("ROLE_ENTRY_DHAK");
    }

    // team member, who approves for team
    private void whenUserIsManager(List<BooleanExpression> conditionList, Set<String> authorities,
                                   boolean pending, QParticipant qparticipant) {
        if (userIsNotAManager(authorities)) {
            return;
        }
        if (pending) {
            conditionList.add(qparticipant.approvalStatus.eq(Approvals.WYC));
        }
    }

    private void whenUserIsDataEntry(List<BooleanExpression> conditionList, Set<String> authorities, boolean pending,
                                     QParticipant qparticipant, BooleanExpression userEqualsTo) {
        if(!isDataEntryUser(authorities)) {
            return;
        }
        BooleanExpression isPending = qparticipant.approvalStatus.lt(Approvals.WYC);
        if (pending) {
            conditionList.add(isPending.and(userEqualsTo));
        } else {
            conditionList.add(userEqualsTo);
        }
    }

    private void whenUserIsTeamLeader(List<BooleanExpression> conditionList, Set<String> authorities,
                                      boolean pending, QParticipant qparticipant,
                                      BooleanExpression userEqualsTo) {
        if (!isRoleTeamLeader(authorities)) {
            return;
        }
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
            BooleanExpression ifBelongsToTeam = qparticipant.roleName.eq(userRole);
            if (pending) {
                BooleanExpression isNotTeamApproved = qparticipant.approvalStatus.lt(Approvals.TEAM);
                BooleanExpression isNotRejected = qparticipant.approvalStatus.gt(Approvals.REJECTED);
                conditionList.add(ifBelongsToTeam.and(isNotTeamApproved).and(isNotRejected));
            } else {
                conditionList.add(ifBelongsToTeam);
            }
        }
    }


    Set<String> getAuthorities(Principal user) {
        return AuthorityUtils.authorityListToSet(((Authentication) user).getAuthorities());
    }

    private boolean isDataEntryUser(Set<String> authorities) {
        return authorities.contains("ROLE_DATA_ENTRY");
    }

    boolean isRoleTeamLeader(Set<String> authorities) {
        return authorities.contains("ROLE_PARTICIPANT_TEAM_APPROVAL");
    }

    boolean userIsNotAManager(Set<String> authorities) {
        return !authorities.contains("ROLE_APPROVAL_STAGE_3");
    }

    boolean userIsaWYC(Set<String> authorities) {
        return authorities.contains("ROLE_APPROVAL_STAGE_1") || authorities.contains("ROLE_APPROVAL_STAGE_2");
    }

    Optional<BooleanExpression> getManagementConditions(Optional<BooleanExpression> conditions, Set<String> authorities, QParticipant qparticipant) {
        String userRole = null;
        for (String role : authorities) {
            if (role.startsWith("ROLE_TEAM_")) {
                userRole = role;
                break;
            }
        }
        if (userRole == null) {
            return Optional.empty();
        }
        BooleanExpression userRoleEq = qparticipant.roleName.eq(userRole);
        return conditions.map(condition -> Optional.of(userRoleEq.and(condition)))
                .orElseGet(() -> Optional.of(userRoleEq));
    }

}
