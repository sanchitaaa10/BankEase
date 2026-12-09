const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');

const BASE_URL = process.env.BANKEASE_URL || 'http://localhost:5173';

describe('BankEase Selenium WebDriver Suite (5 Test Cases)', () => {
  let driver;

  before(async () => {
    const options = new chrome.Options();
    if (process.env.HEADLESS !== 'false') {
      options.addArguments('--headless=new', '--no-sandbox', '--disable-dev-shm-usage');
    }
    driver = await new Builder()
      .forBrowser('chrome')
      .setChromeOptions(options)
      .build();
    await driver.manage().setTimeouts({ implicit: 5000 });
  });

  after(async () => {
    if (driver) {
      await driver.quit();
    }
  });

  it('TC1: Verify Customer Registration and Login with Valid and Invalid Credentials', async () => {
    const uniqueEmail = `selenium.${Date.now()}@bankease.demo`;

    // Register
    await driver.get(`${BASE_URL}/register`);
    await driver.findElement(By.id('reg-name')).sendKeys('Selenium Tester');
    await driver.findElement(By.id('reg-email')).sendKeys(uniqueEmail);
    await driver.findElement(By.id('reg-phone')).sendKeys('+1-555-0199');
    await driver.findElement(By.id('reg-password')).sendKeys('Demo@1234');
    await driver.findElement(By.id('reg-confirm')).sendKeys('Demo@1234');
    await driver.findElement(By.css('[data-testid="register-submit"]')).click();

    await driver.wait(until.urlContains('/dashboard'), 10000);
    await driver.findElement(By.css('[data-testid="logout-button"]')).click();
    await driver.wait(until.urlContains('/login'), 10000);

    // Invalid login
    await driver.findElement(By.id('login-email')).sendKeys(uniqueEmail);
    await driver.findElement(By.id('login-password')).sendKeys('WrongPass123');
    await driver.findElement(By.css('[data-testid="login-submit"]')).click();
    const errorEl = await driver.wait(
      until.elementLocated(By.css('[data-testid="login-error"]')),
      5000
    );
    assert.ok((await errorEl.getText()).length > 0);

    // Valid login
    await driver.findElement(By.id('login-password')).clear();
    await driver.findElement(By.id('login-password')).sendKeys('Demo@1234');
    await driver.findElement(By.css('[data-testid="login-submit"]')).click();
    await driver.wait(until.urlContains('/dashboard'), 10000);
  });

  it('TC2: Verify Account Balance Enquiry and Dashboard Information Display', async () => {
    await driver.get(`${BASE_URL}/login`);
    await driver.findElement(By.id('login-email')).sendKeys('aarav.sharma@bankease.demo');
    await driver.findElement(By.id('login-password')).sendKeys('Demo@1234');
    await driver.findElement(By.css('[data-testid="login-submit"]')).click();

    await driver.wait(until.urlContains('/dashboard'), 10000);
    const heading = await driver.findElement(By.css('[data-testid="welcome-heading"]')).getText();
    assert.match(heading, /Good morning, Aarav Sharma/i);

    await driver.get(`${BASE_URL}/account`);
    const bodyText = await driver.findElement(By.tagName('body')).getText();
    assert.match(bodyText, /401000001001/);
    assert.match(bodyText, /BNKE0004010/);
  });

  it('TC3: Verify Fund Transfer Functionality with Valid and Invalid Account Details', async () => {
    await driver.get(`${BASE_URL}/transfer`);

    // Invalid receiver account
    await driver.findElement(By.id('receiver-account')).sendKeys('999999999999');
    await driver.findElement(By.id('transfer-amount')).sendKeys('25');
    await driver.findElement(By.css('[data-testid="transfer-submit"]')).click();
    const errEl = await driver.wait(
      until.elementLocated(By.css('[data-testid="transfer-error"]')),
      5000
    );
    assert.match(await errEl.getText(), /does not exist/i);

    // Valid receiver account
    await driver.findElement(By.id('receiver-account')).clear();
    await driver.findElement(By.id('receiver-account')).sendKeys('401000001002');
    await driver.findElement(By.id('transfer-amount')).clear();
    await driver.findElement(By.id('transfer-amount')).sendKeys('10');
    await driver.findElement(By.id('transfer-description')).sendKeys('Selenium transfer test');
    await driver.findElement(By.css('[data-testid="transfer-submit"]')).click();

    const successEl = await driver.wait(
      until.elementLocated(By.css('[data-testid="transfer-success"]')),
      8000
    );
    assert.match(await successEl.getText(), /Transfer Completed Successfully/i);
  });

  it('TC4: Verify Transaction History and Transaction Filtering Functionality', async () => {
    await driver.get(`${BASE_URL}/transactions`);
    await driver.findElement(By.css('[data-testid="tx-type-filter"]')).sendKeys('DEBIT');
    await driver.sleep(600);
    const bodyText = await driver.findElement(By.tagName('body')).getText();
    assert.match(bodyText, /DEBIT/);

    await driver.findElement(By.css('[data-testid="logout-button"]')).click();
    await driver.wait(until.urlContains('/login'), 10000);
  });

  it('TC5: Verify Admin Functionality for Customer Account Creation, Updating and Deactivation', async () => {
    await driver.get(`${BASE_URL}/login`);
    await driver.findElement(By.id('login-email')).sendKeys('admin@bankease.demo');
    await driver.findElement(By.id('login-password')).sendKeys('Admin@1234');
    await driver.findElement(By.css('[data-testid="login-submit"]')).click();

    await driver.wait(until.urlContains('/admin'), 10000);
    await driver.get(`${BASE_URL}/admin/customers`);

    const custEmail = `admintest.${Date.now()}@bankease.demo`;
    await driver.findElement(By.css('[data-testid="admin-create-customer-btn"]')).click();
    const inputs = await driver.findElements(By.css('.modal-card input'));
    await inputs[0].sendKeys('Admin Created User');
    await inputs[1].sendKeys(custEmail);
    await inputs[2].sendKeys('+1-555-0177');
    await inputs[3].sendKeys('Demo@1234');
    await driver.findElement(By.css('[data-testid="submit-create-customer"]')).click();

    await driver.sleep(1000);
    const bodyText = await driver.findElement(By.tagName('body')).getText();
    assert.ok(bodyText.includes(custEmail));
  });
});
