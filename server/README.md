# Getting Started

## 启动方式

### 方式一：命令行（Gradle Wrapper）

```bash
cd server
./gradlew bootRun

# 或先构建再运行
./gradlew build
java -jar build/libs/utilities-server-0.0.1-SNAPSHOT.jar
```

### 方式二：IntelliJ IDEA 链接 Gradle 项目

1. 在左侧文件树中找到 `server/build.gradle`
2. 右键点击，选择 **Link Gradle Project**
3. 等待 IDEA 同步依赖完成
4. 打开 `src/main/java/com/example/property/Application.java`，点击左侧绿色运行按钮

### 方式三：IntelliJ IDEA 通过 Project Structure 导入模块

1. 菜单 **File → Project Structure...** (`⌘;`)
2. 左侧选择 **Modules → 点击 +**
3. 选择 **Import Module**，找到 `server/build.gradle`，点击 OK
4. 选择 **Import module from external model → Gradle**，一路 Next 完成
5. 打开 `Application.java`，点击绿色运行按钮启动

### Reference Documentation

For further reference, please consider the following sections:

- [Official Gradle documentation](https://docs.gradle.org)
- [Spring Boot Gradle Plugin Reference Guide](https://docs.spring.io/spring-boot/3.5.0/gradle-plugin)
- [Create an OCI image](https://docs.spring.io/spring-boot/3.5.0/gradle-plugin/packaging-oci-image.html)
- [Spring Web](https://docs.spring.io/spring-boot/3.5.0/reference/web/servlet.html)
- [Spring Security](https://docs.spring.io/spring-boot/3.5.0/reference/web/spring-security.html)
- [Validation](https://docs.spring.io/spring-boot/3.5.0/reference/io/validation.html)
- [Spring Data JPA](https://docs.spring.io/spring-boot/3.5.0/reference/data/sql.html#data.sql.jpa-and-spring-data)

### Guides

The following guides illustrate how to use some features concretely:

- [Building a RESTful Web Service](https://spring.io/guides/gs/rest-service/)
- [Serving Web Content with Spring MVC](https://spring.io/guides/gs/serving-web-content/)
- [Building REST services with Spring](https://spring.io/guides/tutorials/rest/)
- [Securing a Web Application](https://spring.io/guides/gs/securing-web/)
- [Spring Boot and OAuth2](https://spring.io/guides/tutorials/spring-boot-oauth2/)
- [Authenticating a User with LDAP](https://spring.io/guides/gs/authenticating-ldap/)
- [Validation](https://spring.io/guides/gs/validating-form-input/)
- [Accessing Data with JPA](https://spring.io/guides/gs/accessing-data-jpa/)
- [Accessing data with MySQL](https://spring.io/guides/gs/accessing-data-mysql/)

### Additional Links

These additional references should also help you:

- [Gradle Build Scans – insights for your project's build](https://scans.gradle.com#gradle)
