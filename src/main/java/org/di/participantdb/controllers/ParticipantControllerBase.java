package org.di.participantdb.controllers;

import com.fasterxml.jackson.annotation.JsonAutoDetect;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.google.common.io.BaseEncoding;
import com.querydsl.core.types.dsl.*;
import org.di.participantdb.enums.Gender;
import org.di.participantdb.models.QParticipant;
import org.springframework.data.repository.query.Param;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.AuthorityUtils;
import java.io.IOException;
import java.security.Principal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.Period;
import java.time.ZoneId;
import java.util.*;

public class ParticipantControllerBase {

    Optional<BooleanExpression> getFiltering(Optional<String> filter, QParticipant qparticipant) throws IOException {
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
        List<Optional<BooleanExpression>> queries = new ArrayList<>();
        if (actualObj == null) {
            return Optional.empty();
        }
        Optional<BooleanExpression> query;
        query = buildQueryForGroup(actualObj, "events", qparticipant.event.eventName);
        if (query.isPresent()) {
            queries.add(query);
        }
        query = buildQueryForGroup(actualObj, "userName", qparticipant.userName);
        if (query.isPresent()) {
            queries.add(query);
        }
        query = buildQueryForGroup(actualObj, "teams", qparticipant.roleName);
        if (query.isPresent()) {
            queries.add(query);
        }
        query = buildQueryForGroup(actualObj, "committees", qparticipant.committee.name);
        if (query.isPresent()) {
            queries.add(query);
        }
        query = buildQueryForGroup(actualObj, "organizations", qparticipant.organization.name);
        if (query.isPresent()) {
            queries.add(query);
        }
        query = buildQueryForDate(actualObj, qparticipant.event.eventDate);
        if (query.isPresent()) {
            queries.add(query);
        }
        query = buildQueryForGroup(actualObj, "gender", qparticipant.gender);
        if (query.isPresent()) {
            queries.add(query);
        }
        query = buildQueryForGroup(actualObj, qparticipant.approvalStatus);
        if (query.isPresent()) {
            queries.add(query);
        }
        query = findByPhoneNumber(actualObj, qparticipant);
        if (query.isPresent()) {
            queries.add(query);
        }
        Optional<BooleanExpression> finalQuery = Optional.empty();
        for (Optional<BooleanExpression> _query : queries) {
            finalQuery = finalQuery.map(booleanExpression -> Optional.of(
                    booleanExpression.and(_query.get()))).orElse(_query);
        }
        return finalQuery;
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
        } catch(NullPointerException ne) {
        } catch (NumberFormatException nfe) {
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
            q = colPath.goe(new Date(startDate.get()))
                       .and(colPath.loe(new Date(endDate.get())
            ));
        } else if(startDate.isPresent()) {
            // some reason eq does not work, so we do some date
            // calculation using localdate and convert it to date
            LocalDate sd = Instant.ofEpochMilli(startDate.get()).atZone(ZoneId.systemDefault()).toLocalDate();
            Date aDayBefore = Date.from(
                    sd.minusDays(1)
                            .atStartOfDay(ZoneId.systemDefault())
                            .toInstant()
            );
            Date aDayLater = Date.from(
                    sd.plusDays(1)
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

    Optional<BooleanExpression> getResponseEntity(Principal user, Optional<String> filter, boolean pending) {
        Set<String> authorities = AuthorityUtils.authorityListToSet(((Authentication) user).getAuthorities());
        QParticipant qparticipant = QParticipant.participant;
        Optional<BooleanExpression> conditions = Optional.empty();
        try {
            conditions = getFiltering(filter, qparticipant);
        } catch(Exception e){
            e.printStackTrace();
        }
        BooleanExpression userEqualsTo = qparticipant.userName.eq(user.getName());
        ///
        if (userIsaManager(authorities)) {
            if(pending) {
                BooleanExpression isPending = qparticipant.approvalStatus.lt(Approvals.FINAL)
                        .and(qparticipant.approvalStatus.goe(Approvals.TEAM));
                conditions = conditions.map(booleanExpression -> Optional.of(isPending.and(booleanExpression)))
                        .orElseGet(() -> Optional.of(isPending));
            }
        } else if (isRoleTeamLeader(authorities)) {
            String userRole = null;
            for (String role : authorities) {
                if (role.startsWith("ROLE_TEAM_")) {
                    userRole = role;
                    break;
                }
            }
            if (userRole == null) {
                // if user role is not mentioned, there's something not right,
                // return only user based result
                return Optional.of(userEqualsTo);
            }
            BooleanExpression ifBelongsToTeam = qparticipant.roleName.eq(userRole);
            if(pending) {
                BooleanExpression isNotTeamApproved = qparticipant.approvalStatus.lt(Approvals.TEAM);
                BooleanExpression isNotRejected = qparticipant.approvalStatus.gt(Approvals.REJECTED);
                conditions = conditions.map(booleanExpression -> Optional.of(
                        ifBelongsToTeam.and(isNotTeamApproved)
                                .and(isNotRejected)
                                .and(booleanExpression))).orElseGet(() -> Optional.of(
                        ifBelongsToTeam.and(isNotTeamApproved)
                                .and(isNotRejected)));
            } else {
                return conditions.map(condition -> Optional.of(ifBelongsToTeam.and(condition)))
                        .orElseGet(() -> Optional.of(ifBelongsToTeam));
            }
        } else {
            BooleanExpression isPending = qparticipant.approvalStatus.lt(Approvals.TEAM);
            if(pending) {
                conditions = conditions.map(booleanExpression -> Optional.of(
                        isPending.and(userEqualsTo.and(booleanExpression))
                )).orElseGet(() -> Optional.of(isPending.and(userEqualsTo)));
            } else {
                conditions = conditions.map(booleanExpression ->
                        Optional.of(userEqualsTo.and(booleanExpression)
                )).orElseGet(() -> Optional.of(userEqualsTo));
            }
        }
        //
        return conditions;
    }

    boolean isRoleTeamLeader(Set<String> authorities) {
        return authorities.contains("ROLE_PARTICIPANT_TEAM_APPROVAL");
    }

    boolean userIsaManager(Set<String> authorities) {
        return authorities.contains("ROLE_MANAGER") || authorities.contains("ROLE_ADMIN") || authorities.contains("ROLE_DIRECTOR");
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
