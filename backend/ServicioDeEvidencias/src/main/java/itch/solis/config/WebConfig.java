package itch.solis.config;

import java.io.File;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {

        String ruta = new File("imagenes_reportes")
                .getAbsoluteFile()
                .toURI()
                .toString();

        registry.addResourceHandler("/imagenes_reportes/**")
                .addResourceLocations(ruta);
    }
}
