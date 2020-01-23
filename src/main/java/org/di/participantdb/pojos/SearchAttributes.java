package org.di.participantdb.pojos;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.google.common.io.BaseEncoding;
import com.querydsl.core.types.dsl.BooleanExpression;
import lombok.Data;
import lombok.experimental.Accessors;
import org.di.participantdb.controllers.ParticipantListQuery;
import org.di.participantdb.controllers.ParticipantsListForUser;
import org.di.participantdb.models.QParticipant;

import java.nio.charset.StandardCharsets;
import java.security.Principal;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Data
@Accessors(chain = true)
public class SearchAttributes {
    private final QParticipant qparticipant;
    private boolean isPending;
    private String filterData;
    private boolean isDeleted;
    private List<BooleanExpression> conditionList = new ArrayList<>();
    private JsonNode actualObj;
    private String keyword;
    private String likeKeyWord;
    private boolean searchOnlyIdOrPhone;
    private boolean searchKeyProvided;
    private long participantId;
    private boolean filtersValid = false;
    private Principal user;

    public SearchAttributes() {
        qparticipant = QParticipant.participant;
    }

    public SearchAttributes onlyPending(boolean isPending) {
        this.isPending = isPending;
        return this;
    }

    public SearchAttributes filterBy(Optional<String> filter) {
        if (filter.isEmpty()) {
            return this;
        }
        filterData = new String(
                BaseEncoding.base64().decode(filter.get()),
                StandardCharsets.UTF_8
        );
        ObjectMapper mapper = new ObjectMapper();
        try {
            actualObj = mapper.readTree(filterData);
            filtersValid = true;
        } catch (JsonProcessingException e) {
            actualObj = null;
        }
        return this;
    }

    public SearchAttributes onlyDeleted(boolean isDeleted) {
        this.isDeleted = isDeleted;
        return this;
    }

    public SearchAttributes signedInUser(Principal user) {
        this.user = user;
        return this;
    }

    public SearchAttributes searchBy(Optional<String> searchKey) {
        searchKeyProvided = false;
        searchOnlyIdOrPhone = false;
        if (searchKey.isEmpty()) {
            return this;
        }
        String keyword = searchKey.get();
        if (keyword.equals("")) {
            return this;
        }
        String likeKeyWord = "%" + keyword.toLowerCase() + "%";
        try {
            long id = Long.parseLong(keyword);
            searchOnlyIdOrPhone = true;
            this.participantId = id;
        } catch (NumberFormatException ignored) {
        }
        this.keyword = likeKeyWord;
        searchKeyProvided = true;
        return this;
    }

    public ParticipantListQuery buildSearcher() {
        return new ParticipantsListForUser();
    }
}
