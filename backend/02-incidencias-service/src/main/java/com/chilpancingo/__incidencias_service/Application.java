package com.chilpancingo.__incidencias_service;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

import com.chilpancingo.__incidencias_service.ssl.SSLUtil;

@SpringBootApplication
public class Application {

	public static void main(String[] args) {
        SSLUtil.disableSSLVerification(); // desactiva SSL globalmente
		SpringApplication.run(Application.class, args);
	}

}
