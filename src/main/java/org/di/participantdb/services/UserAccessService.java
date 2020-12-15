package org.di.participantdb.services;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.AuthorityUtils;
import org.springframework.web.client.HttpClientErrorException;

import java.security.Principal;
import java.util.Set;

public class UserAccessService {

    public static String getRegionFromAuthority(Set<String> authorities) {
        return authorities.stream()
                .filter(authority -> authority.startsWith("ROLE_ENTRY_"))
                .findFirst()
                .orElseThrow();
    }

    public static Set<String> getAuthorities(Principal user) {
        return AuthorityUtils.authorityListToSet(((Authentication) user).getAuthorities());
    }

    public static String getRegionFromUser(Principal user) {
        return getAuthorities(user).stream()
                .filter(authority -> authority.startsWith("ROLE_ENTRY_"))
                .findFirst()
                .orElse("");
    }
}
