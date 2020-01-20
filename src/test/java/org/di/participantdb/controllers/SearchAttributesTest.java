package org.di.participantdb.controllers;

import org.junit.jupiter.api.Test;
import org.mockito.Mockito;

import java.security.Principal;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

class SearchAttributesTest {

    @Test
    void hasFilter() {
        Principal mockPrincipal = Mockito.mock(Principal.class);
        SearchAttributes searchAttributes =
                new SearchAttributes();
        String testFilter = "eyJldmVudERhdGVTdGFydCI6IiIsImV2ZW50RGF0ZUVuZCI6IiIsInRlYW1zIjpbXSwiZXZlbnRzIjpbXSwib3JnYW5pemF0aW9ucyI6W3sibGFiZWwiOiJQcm90aG9tIGFsbyIsInZhbHVlIjoiUHJvdGhvbSBhbG8ifV0sImNvbW1pdHRlZXMiOltdLCJnZW5kZXIiOltdLCJhcHByb3ZhbFN0YXR1cyI6W10sInBhcnRpZXMiOltdfQ==";
        searchAttributes.filterBy(Optional.of(testFilter));
        assertEquals(
                searchAttributes.getFilterData(),
                "{\"eventDateStart\":\"\",\"eventDateEnd\":\"\",\"teams\":[],\"events\":[],\"organizations\":[{\"label\":\"Prothom alo\",\"value\":\"Prothom alo\"}],\"committees\":[],\"gender\":[],\"approvalStatus\":[],\"parties\":[]}"
        );
        assertEquals(
                searchAttributes.getActualObj().path("organizations").path(0).path("label").asText(),
                "Prothom alo"
        );
    }

    @Test
    void hasSearchDefault() {
        Principal mockPrincipal = Mockito.mock(Principal.class);
        SearchAttributes searchAttributes =
                new SearchAttributes();
        String searchkey = "Issue";
        searchAttributes.searchBy(Optional.of(searchkey));
        assertFalse(searchAttributes.isSearchOnlyIdOrPhone());
        assertTrue(searchAttributes.isSearchKeyProvided());
        assertEquals(searchAttributes.getKeyword(), "%issue%");
    }

    @Test
    void hasSearchPhone() {
        Principal mockPrincipal = Mockito.mock(Principal.class);
        SearchAttributes searchAttributes =
                new SearchAttributes();
        String searchkey = "01711";
        searchAttributes.searchBy(Optional.of(searchkey));
        assertTrue(searchAttributes.isSearchOnlyIdOrPhone());
        assertTrue(searchAttributes.isSearchKeyProvided());
        assertEquals(searchAttributes.getKeyword(), "%01711%");
        assertEquals(searchAttributes.getParticipantId(), 1711);
    }

    @Test
    void hasSearchPhoneEmpty() {
        Principal mockPrincipal = Mockito.mock(Principal.class);
        SearchAttributes searchAttributes =
                new SearchAttributes();
        searchAttributes.searchBy(Optional.of(""));
        assertFalse(searchAttributes.isSearchOnlyIdOrPhone());
        assertFalse(searchAttributes.isSearchKeyProvided());
        assertNull(searchAttributes.getKeyword());
        assertEquals(searchAttributes.getParticipantId(), 0);
    }

    @Test
    void buildDefault() {
        Principal mockPrincipal = Mockito.mock(Principal.class);
        SearchAttributes searchAttributes =
                new SearchAttributes();
        ParticipantListQuery searcher = searchAttributes.buildSearcher();
        assertEquals(searcher.getClass(), ParticipantsListForUser.class);
    }
}