package com.pushti.inventory.bootstrap;

import java.sql.Connection;
import javax.sql.DataSource;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DbInfoLogger implements CommandLineRunner {
  private final DataSource dataSource;

  public DbInfoLogger(DataSource dataSource) {
    this.dataSource = dataSource;
  }

  @Override
  public void run(String... args) throws Exception {
    try (Connection c = dataSource.getConnection()) {
      String url = c.getMetaData().getURL();
      String user = c.getMetaData().getUserName();
      String catalog = c.getCatalog();
      System.out.println("[DB] url=" + url);
      System.out.println("[DB] user=" + user);
      System.out.println("[DB] catalog=" + catalog);
    }
  }
}

