package com.bankease.tests;

import org.openqa.selenium.By;
import org.openqa.selenium.Dimension;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.chrome.ChromeOptions;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.Select;
import org.openqa.selenium.support.ui.WebDriverWait;
import org.testng.Assert;
import org.testng.annotations.AfterClass;
import org.testng.annotations.BeforeClass;
import org.testng.annotations.Test;

import java.time.Duration;
import java.util.List;

public class BankEaseSeleniumTests {

    private static final String BASE_URL =
            System.getProperty("bankease.url", "http://localhost:5173");

    private WebDriver driver;
    private WebDriverWait wait;

    @BeforeClass
    public void setUp() {
        ChromeOptions options = new ChromeOptions();
        boolean headless = Boolean.parseBoolean(System.getProperty("headless", "false"));
        if (headless) {
            options.addArguments("--headless=new", "--no-sandbox", "--disable-dev-shm-usage", "--window-size=1440,900");
        }
        driver = new ChromeDriver(options);
        driver.manage().window().setSize(new Dimension(1440, 900));
        wait = new WebDriverWait(driver, Duration.ofSeconds(10));
    }

    @AfterClass(alwaysRun = true)
    public void tearDown() {
        if (driver != null) {
            driver.quit();
        }
    }

    @Test(priority = 1, description = "1. Verify Customer Registration and Login Functionality with Valid and Invalid Credentials")
    public void testCustomerRegistrationAndLogin() {
        String uniqueEmail = "selenium." + System.currentTimeMillis() + "@bankease.demo";

        // Register new customer
        driver.get(BASE_URL + "/register");
        wait.until(ExpectedConditions.visibilityOfElementLocated(By.id("reg-name"))).sendKeys("Selenium Java Tester");
        driver.findElement(By.id("reg-email")).sendKeys(uniqueEmail);
        driver.findElement(By.id("reg-phone")).sendKeys("+1-555-0199");
        driver.findElement(By.id("reg-password")).sendKeys("Demo@1234");
        driver.findElement(By.id("reg-confirm")).sendKeys("Demo@1234");
        driver.findElement(By.cssSelector("[data-testid='register-submit']")).click();

        wait.until(ExpectedConditions.urlContains("/dashboard"));

        // Logout
        wait.until(ExpectedConditions.elementToBeClickable(By.cssSelector("[data-testid='logout-button']"))).click();
        wait.until(ExpectedConditions.urlContains("/login"));

        // Invalid login attempt
        wait.until(ExpectedConditions.visibilityOfElementLocated(By.id("login-email"))).sendKeys(uniqueEmail);
        driver.findElement(By.id("login-password")).sendKeys("WrongPassword1");
        driver.findElement(By.cssSelector("[data-testid='login-submit']")).click();

        WebElement loginError = wait.until(
                ExpectedConditions.visibilityOfElementLocated(By.cssSelector("[data-testid='login-error']"))
        );
        Assert.assertFalse(loginError.getText().isBlank(), "Expected error message for invalid login");

        // Valid login attempt
        WebElement passwordInput = driver.findElement(By.id("login-password"));
        passwordInput.clear();
        passwordInput.sendKeys("Demo@1234");
        driver.findElement(By.cssSelector("[data-testid='login-submit']")).click();

        wait.until(ExpectedConditions.urlContains("/dashboard"));
        WebElement welcome = wait.until(
                ExpectedConditions.visibilityOfElementLocated(By.cssSelector("[data-testid='welcome-heading']"))
        );
        Assert.assertTrue(welcome.getText().contains("Selenium Java Tester"));

        // Logout for next test
        driver.findElement(By.cssSelector("[data-testid='logout-button']")).click();
        wait.until(ExpectedConditions.urlContains("/login"));
    }

    @Test(priority = 2, description = "2. Verify Account Balance Enquiry and Dashboard Information Display")
    public void testAccountBalanceAndDashboardDisplay() {
        driver.get(BASE_URL + "/login");
        wait.until(ExpectedConditions.visibilityOfElementLocated(By.id("login-email"))).sendKeys("aarav.sharma@bankease.demo");
        driver.findElement(By.id("login-password")).sendKeys("Demo@1234");
        driver.findElement(By.cssSelector("[data-testid='login-submit']")).click();

        wait.until(ExpectedConditions.urlContains("/dashboard"));
        WebElement welcome = wait.until(
                ExpectedConditions.visibilityOfElementLocated(By.cssSelector("[data-testid='welcome-heading']"))
        );
        Assert.assertTrue(welcome.getText().contains("Good morning, Aarav Sharma"));

        String dashboardText = driver.findElement(By.tagName("body")).getText();
        Assert.assertTrue(dashboardText.contains("401000001001"), "Account number should be visible on dashboard");

        // Navigate to Account Details
        driver.get(BASE_URL + "/account");
        wait.until(ExpectedConditions.textToBePresentInElementLocated(By.tagName("body"), "BNKE0004010"));
        String accountText = driver.findElement(By.tagName("body")).getText();
        Assert.assertTrue(accountText.contains("401000001001"));
        Assert.assertTrue(accountText.contains("SAVINGS"));
    }

    @Test(priority = 3, description = "3. Verify Fund Transfer Functionality with Valid and Invalid Account Details")
    public void testFundTransferValidAndInvalid() {
        driver.get(BASE_URL + "/transfer");

        // Invalid receiver account number
        wait.until(ExpectedConditions.visibilityOfElementLocated(By.id("receiver-account"))).sendKeys("999999999999");
        driver.findElement(By.id("transfer-amount")).sendKeys("25");
        driver.findElement(By.cssSelector("[data-testid='transfer-submit']")).click();

        WebElement transferError = wait.until(
                ExpectedConditions.visibilityOfElementLocated(By.cssSelector("[data-testid='transfer-error']"))
        );
        Assert.assertTrue(transferError.getText().toLowerCase().contains("does not exist"));

        // Valid fund transfer
        WebElement receiverInput = driver.findElement(By.id("receiver-account"));
        receiverInput.clear();
        receiverInput.sendKeys("401000001002");

        WebElement amountInput = driver.findElement(By.id("transfer-amount"));
        amountInput.clear();
        amountInput.sendKeys("15.00");

        driver.findElement(By.id("transfer-description")).sendKeys("Selenium Java E2E Transfer");
        driver.findElement(By.cssSelector("[data-testid='transfer-submit']")).click();

        WebElement transferSuccess = wait.until(
                ExpectedConditions.visibilityOfElementLocated(By.cssSelector("[data-testid='transfer-success']"))
        );
        Assert.assertTrue(transferSuccess.getText().contains("Transfer Completed Successfully"));
    }

    @Test(priority = 4, description = "4. Verify Transaction History and Transaction Filtering Functionality")
    public void testTransactionHistoryAndFiltering() {
        driver.get(BASE_URL + "/transactions");

        WebElement typeFilter = wait.until(
                ExpectedConditions.visibilityOfElementLocated(By.cssSelector("[data-testid='tx-type-filter']"))
        );
        new Select(typeFilter).selectByValue("DEBIT");

        wait.until(ExpectedConditions.textToBePresentInElementLocated(By.tagName("body"), "DEBIT"));
        String bodyText = driver.findElement(By.tagName("body")).getText();
        Assert.assertTrue(bodyText.contains("DEBIT"));

        // Logout before Admin test
        driver.findElement(By.cssSelector("[data-testid='logout-button']")).click();
        wait.until(ExpectedConditions.urlContains("/login"));
    }

    @Test(priority = 5, description = "5. Verify Admin Functionality for Customer Account Creation, Updating and Deactivation")
    public void testAdminCustomerManagement() {
        driver.get(BASE_URL + "/login");
        wait.until(ExpectedConditions.visibilityOfElementLocated(By.id("login-email"))).sendKeys("admin@bankease.demo");
        driver.findElement(By.id("login-password")).sendKeys("Admin@1234");
        driver.findElement(By.cssSelector("[data-testid='login-submit']")).click();

        wait.until(ExpectedConditions.urlContains("/admin"));
        driver.get(BASE_URL + "/admin/customers");

        String custEmail = "admincreated." + System.currentTimeMillis() + "@bankease.demo";

        // 1. Create Customer
        wait.until(ExpectedConditions.elementToBeClickable(By.cssSelector("[data-testid='admin-create-customer-btn']"))).click();
        List<WebElement> createInputs = wait.until(
                ExpectedConditions.visibilityOfAllElementsLocatedBy(By.cssSelector(".modal-card input"))
        );
        createInputs.get(0).sendKeys("Admin Test Customer");
        createInputs.get(1).sendKeys(custEmail);
        createInputs.get(2).sendKeys("+1-555-0177");
        createInputs.get(3).sendKeys("Demo@1234");
        driver.findElement(By.cssSelector("[data-testid='submit-create-customer']")).click();

        wait.until(ExpectedConditions.textToBePresentInElementLocated(By.tagName("body"), custEmail));

        // 2. Update Customer
        driver.findElement(By.cssSelector("[data-testid='edit-customer-" + custEmail + "']")).click();
        List<WebElement> editInputs = wait.until(
                ExpectedConditions.visibilityOfAllElementsLocatedBy(By.cssSelector(".modal-card input"))
        );
        editInputs.get(0).clear();
        editInputs.get(0).sendKeys("Admin Updated Customer");
        driver.findElement(By.cssSelector("[data-testid='submit-edit-customer']")).click();

        wait.until(ExpectedConditions.invisibilityOfElementLocated(By.cssSelector(".modal-backdrop")));
        wait.until(ExpectedConditions.textToBePresentInElementLocated(By.tagName("body"), "Admin Updated Customer"));

        // 3. Deactivate Customer Account
        wait.until(ExpectedConditions.refreshed(
                ExpectedConditions.elementToBeClickable(By.cssSelector("[data-testid='toggle-status-" + custEmail + "']"))
        )).click();
        WebElement confirmBtn = wait.until(
                ExpectedConditions.elementToBeClickable(By.xpath("//div[@role='dialog']//button[contains(., 'Deactivate')]"))
        );
        confirmBtn.click();

        wait.until(ExpectedConditions.textToBePresentInElementLocated(
                By.cssSelector("[data-testid='toggle-status-" + custEmail + "']"), "Activate"
        ));
    }
}
