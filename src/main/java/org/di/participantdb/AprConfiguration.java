package org.di.participantdb;

import org.apache.catalina.LifecycleListener;
import org.apache.catalina.core.AprLifecycleListener;
import org.apache.coyote.http11.Http11AprProtocol;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.web.embedded.tomcat.TomcatServletWebServerFactory;
import org.springframework.boot.web.server.Ssl;
import org.springframework.boot.web.servlet.server.ServletWebServerFactory;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.Collections;

/**
 * NOTE: You also need to install APR on your system, on Arch Linux the package is called `tomcat-native`.
 */
@Configuration
public class AprConfiguration {

    @Bean
    public ServletWebServerFactory servletContainer() {
        TomcatServletWebServerFactory container = new TomcatServletWebServerFactory() {
            @Override
            public Ssl getSsl() {
                return null;
            }
        };
        // LifecycleListener arpLifecycle = new AprLifecycleListener();
        container.setProtocol("org.apache.coyote.http11.Http11AprProtocol");
        container.setTomcatConnectorCustomizers(Collections.singletonList(connector -> {
            connector.setScheme("https");
            connector.setSecure(true);
            Http11AprProtocol protocol = (Http11AprProtocol) connector.getProtocolHandler();
            protocol.setSSLEnabled(true);
            protocol.setSSLCertificateKeyFile("/etc/ssl/certs/pdb.key.pem");
            protocol.setSSLCertificateFile("/etc/ssl/certs/pdb.cert.pem");
            protocol.setKeyPass("do it the hard way");
        }));
        //container.addContextLifecycleListeners(arpLifecycle);
        return container;
    }
}
