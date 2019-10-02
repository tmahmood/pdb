package org.di.participantdb.controllers;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.google.common.io.BaseEncoding;
import com.querydsl.core.types.dsl.*;
import org.di.participantdb.UserTypeDetect;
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
        buildQueryForGroup(actualObj, "teams", qparticipant.event.roleName).ifPresent(queries::add);
        buildQueryForGroup(actualObj, "committees", qparticipant.committee.name).ifPresent(queries::add);
        buildQueryForGroup(actualObj, "organizations", qparticipant.organization.name).ifPresent(queries::add);
        buildQueryForGroup(actualObj, "divisions", qparticipant.division.id).ifPresent(queries::add);
        buildQueryForGroup(actualObj, "districts", qparticipant.district.id).ifPresent(queries::add);
        buildQueryForGroup(actualObj, "parties", qparticipant.party.name).ifPresent(queries::add);
        buildQueryForDate(actualObj, qparticipant.event.eventDate).ifPresent(queries::add);
        buildQueryForGroup(actualObj, qparticipant.gender).ifPresent(queries::add);
        buildQueryForGroup(actualObj, qparticipant.approvalStatus).ifPresent(queries::add);
        findByPhoneNumber(actualObj, qparticipant).ifPresent(queries::add);
        return buildFinalQuery(queries);
    }

    private Optional<BooleanExpression> buildFinalQuery(List<BooleanExpression> queries) {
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

    private Optional<BooleanExpression> findByPhoneNumber(JsonNode actualObj, QParticipant qParticipant) {
        JsonNode phoneObj = actualObj.path("phone");
        if (phoneObj!= null)  {
            if (phoneObj.asText() != "") {
                return Optional.of(qParticipant.phone.like("%" + phoneObj.asText() + "%"));
            }
        }
        return Optional.empty();
    }

    private Optional<BooleanExpression> buildQueryForGroup(JsonNode actualObj, EnumPath<Gender> colPath) {
        Optional<BooleanExpression> _query = Optional.empty();
        for (final JsonNode objNode : actualObj.path("gender").findValues("value")) {
            BooleanExpression q = colPath.eq(Gender.valueOf(objNode.asText()));
            _query = appendToExistingQuery(_query, q);
        }
        return _query;
    }

    private Optional<LocalDate> getDateFromString(JsonNode actualObj, String field) {
        try {
            String obj = actualObj.findValue(field).asText();
            long num = Long.parseLong(obj);
            LocalDate sd = Instant.ofEpochMilli(num).atZone(ZoneId.systemDefault()).toLocalDate();
            return Optional.of(sd);
        } catch(NullPointerException | NumberFormatException ignored) {
        }
        return Optional.empty();
    }

    private Optional<BooleanExpression> buildQueryForDate(JsonNode actualObj, DatePath<LocalDate> colPath) {
        Optional<LocalDate> startDate = getDateFromString(actualObj, "eventDateStart");
        Optional<LocalDate> endDate = getDateFromString(actualObj, "eventDateEnd");
        if (!(startDate.isPresent() || endDate.isPresent())) {
            return Optional.empty();
        }
        BooleanExpression q;
        if (startDate.isPresent() && endDate.isPresent()) {
            q = colPath.goe(startDate.get()).and(colPath.loe(endDate.get()));
        } else if(startDate.isPresent()) {
            LocalDate pd = startDate.get().minusDays(1);
            LocalDate nd = startDate.get().plusDays(1);
            q = colPath.between(pd, nd);
        } else {
            q = colPath.loe(endDate.get());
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
        if (keyword.equals("")) {
            return null;
        }
        QParticipant qParticipant = QParticipant.participant;
        try {
            long id = Long.parseLong(keyword);
            return qParticipant.id.eq(id).or(qParticipant.phone.likeIgnoreCase("%" + keyword.toLowerCase() + "%"));
        } catch (NumberFormatException ignored) {
        }
        return qParticipant.name.likeIgnoreCase("%" + keyword.toLowerCase() + "%")
                .or(qParticipant.event.eventName.likeIgnoreCase("%" + keyword.toLowerCase() + "%"))
                .or(qParticipant.party.name.likeIgnoreCase("%" + keyword.toLowerCase() + "%"))
                .or(qParticipant.phone.likeIgnoreCase("%" + keyword.toLowerCase() + "%"))
                .or(qParticipant.division.name.likeIgnoreCase("%" + keyword.toLowerCase() + "%"))
                .or(qParticipant.district.name.likeIgnoreCase("%" + keyword.toLowerCase() + "%"))
                .or(qParticipant.instituteName.likeIgnoreCase("%" + keyword.toLowerCase() + "%"))
                .or(qParticipant.organization.name.likeIgnoreCase("%" + keyword.toLowerCase() + "%"))
                .or(qParticipant.committee.name.likeIgnoreCase("%" + keyword.toLowerCase() + "%"))
                .or(qParticipant.designation.name.likeIgnoreCase("%" + keyword.toLowerCase() + "%"));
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
        UserTypeDetect detectUserType = UserTypeDetect.findUserType(authorities);
        detectUserType.listingCondition(conditionList, pending, userEqualsTo);
        search.ifPresent(s -> {
            if (!s.equals("")) {
                conditionList.add(getSearchCondition(s));
            }
        });
        return buildFinalQuery(conditionList);
    }

    String getRegionFromAuthority(Set<String> authorities) {
        return authorities.stream().filter(authority -> authority.startsWith("ROLE_ENTRY_")).findFirst().orElse("ROLE_ENTRY_DHAK");
    }

    Set<String> getAuthorities(Principal user) {
        return AuthorityUtils.authorityListToSet(((Authentication) user).getAuthorities());
    }

}

