package com.medipredx.config;

import org.springframework.boot.autoconfigure.mongo.MongoClientSettingsBuilderCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.concurrent.TimeUnit;

@Configuration
public class MongoConfig {

    @Bean
    public MongoClientSettingsBuilderCustomizer mongoTimeoutCustomizer() {
        return builder -> builder
                .applyToClusterSettings(cluster ->
                        cluster.serverSelectionTimeout(4, TimeUnit.SECONDS))
                .applyToSocketSettings(socket ->
                        socket.connectTimeout(4, TimeUnit.SECONDS)
                              .readTimeout(5, TimeUnit.SECONDS));
    }
}
