package com.pushti.inventory.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.info.Info;
import org.springdoc.core.customizers.OpenApiCustomizer;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Bean;

@Configuration
@OpenAPIDefinition(
    info = @Info(title = "Pushti Inventory API", version = "v1")
)
public class OpenApiConfig {

  @Bean
  public OpenApiCustomizer removeSecurityFromDocs() {
    return (openApi) -> {
      openApi.setSecurity(null);
      Components components = openApi.getComponents();
      if (components != null) {
        components.setSecuritySchemes(null);
      }
    };
  }

  @Bean
  public OpenAPI baseOpenApi() {
    // Ensure components exists so the customizer can safely remove securitySchemes even if added by auto-config.
    return new OpenAPI().components(new Components());
  }
}
