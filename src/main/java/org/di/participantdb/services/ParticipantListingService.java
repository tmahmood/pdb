package org.di.participantdb.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.querydsl.core.types.dsl.*;
import org.di.participantdb.UserTypeDetect;
import org.di.participantdb.pojos.SearchAttributes;
import org.di.participantdb.enums.Gender;
import org.di.participantdb.models.QParticipant;
import org.di.participantdb.repositories.ParticipantRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.AuthorityUtils;
import org.springframework.stereotype.Service;

import javax.persistence.EntityManager;
import javax.persistence.PersistenceContext;
import java.io.IOException;
import java.security.Principal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.Set;

@Service
public class ParticipantListingService {

    final
    ParticipantRepository participantRepository;
    @PersistenceContext
    private EntityManager em;

    @Autowired
    public ParticipantListingService(ParticipantRepository participantRepository) {
        this.participantRepository = participantRepository;
    }

    public BooleanExpression buildConditions(SearchAttributes pattr) {
        Optional<BooleanExpression> conditions = getResponseEntity(pattr);
        return conditions.orElse(null);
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
        if (phoneObj != null) {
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
        } catch (NullPointerException | NumberFormatException ignored) {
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
        } else if (startDate.isPresent()) {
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

    protected void applyUserRoleToSearchResult(Principal user, boolean pending, List<BooleanExpression> conditionList, QParticipant qparticipant) {
        Set<String> authorities = getAuthorities(user);
        if (!authorities.contains("ROLE_CAN_SEARCH_ALL")) {
            BooleanExpression userEqualsTo = qparticipant.userName.eq(user.getName());
            UserTypeDetect.findUserType(authorities)
                    .listingCondition(conditionList, pending, userEqualsTo);
        }
    }

    private Optional<BooleanExpression> appendToExistingQuery(Optional<BooleanExpression> query, BooleanExpression q) {
        query = query.map(booleanExpression -> booleanExpression.or(q)).or(() -> Optional.of(q));
        return query;
    }

    private BooleanExpression getSearchCondition(String likeKeyWord, Long id) {
        QParticipant qParticipant = QParticipant.participant;
        if (id != 0) {
            return qParticipant.id.eq(id).or(qParticipant.phone.likeIgnoreCase(likeKeyWord));
        }
        return qParticipant.name.likeIgnoreCase(likeKeyWord)
                .or(qParticipant.event.eventName.likeIgnoreCase(likeKeyWord))
                .or(qParticipant.party.name.likeIgnoreCase(likeKeyWord))
                .or(qParticipant.phone.likeIgnoreCase(likeKeyWord))
                .or(qParticipant.division.name.likeIgnoreCase(likeKeyWord))
                .or(qParticipant.district.name.likeIgnoreCase(likeKeyWord))
                .or(qParticipant.instituteName.likeIgnoreCase(likeKeyWord))
                .or(qParticipant.organization.name.likeIgnoreCase(likeKeyWord))
                //.or(qParticipant.committee.name.likeIgnoreCase(likeKeyWord))
                .or(qParticipant.designation.name.likeIgnoreCase(likeKeyWord));
    }

    Optional<BooleanExpression> getResponseEntity(SearchAttributes searchAttributes) {
        QParticipant qparticipant = QParticipant.participant;
        List<BooleanExpression> conditionList = new ArrayList<>();
        // determine if filter is provided and set required conditions
        if (searchAttributes.isFiltersValid()) {
            Optional<BooleanExpression> tmp;
            try {
                tmp = setFiltering(searchAttributes.getActualObj(), qparticipant);
                tmp.ifPresent(conditionList::add);
            } catch (IOException e) {
                e.printStackTrace();
            }
        }
        // check if we want deleted participants
        BooleanExpression checkDeleted = qparticipant.deleted.isFalse();
        if (searchAttributes.isDeleted()) {
            checkDeleted = qparticipant.deleted.isTrue();
        }
        conditionList.add(checkDeleted);
        // are we doing a search?
        if (searchAttributes.isSearchKeyProvided()) {
            conditionList.add(
                    getSearchCondition(
                            searchAttributes.getKeyword(),
                            searchAttributes.getParticipantId()
                    )
            );
        }
        applyUserRoleToSearchResult(searchAttributes.getUser(), searchAttributes.isPending(), conditionList, qparticipant);
        // finalize the query
        return buildFinalQuery(conditionList);
    }

    private Optional<BooleanExpression> setFiltering(JsonNode actualObj, QParticipant qparticipant) throws IOException {
        // filtering
        // we receive filtering data as json
        // {
        //      "events": [
        //                  { "value": "Some event name" }
        //      ]
        // }
        List<BooleanExpression> queries = new ArrayList<>();
        buildQueryForGroup(actualObj, "events", qparticipant.event.eventName).ifPresent(queries::add);
        buildQueryForGroup(actualObj, "userName", qparticipant.userName).ifPresent(queries::add);
        buildQueryForGroup(actualObj, "teams", qparticipant.roleName).ifPresent(queries::add);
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

    String getRegionFromAuthority(Set<String> authorities) {
        return authorities.stream().filter(authority -> authority.startsWith("ROLE_ENTRY_")).findFirst().orElse("ROLE_ENTRY_DHAK");
    }

    Set<String> getAuthorities(Principal user) {
        return AuthorityUtils.authorityListToSet(((Authentication) user).getAuthorities());
    }

}
