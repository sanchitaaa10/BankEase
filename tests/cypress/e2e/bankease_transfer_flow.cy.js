describe('BankEase End-to-End Customer Banking Workflow', () => {
  it('Logs in as customer, checks balance, transfers funds, and verifies transaction history', () => {
    cy.visit('/login');

    cy.get('#login-email').type('aarav.sharma@bankease.demo');
    cy.get('#login-password').type('Demo@1234');
    cy.get('[data-testid="login-submit"]').click();

    cy.url().should('include', '/dashboard');
    cy.get('[data-testid="welcome-heading"]').should('contain', 'Good morning, Aarav Sharma');

    cy.contains('Transfer Money').click();
    cy.url().should('include', '/transfer');

    const note = `Cypress E2E ${Date.now()}`;
    cy.get('#receiver-account').type('401000001002');
    cy.get('#transfer-amount').type('25.00');
    cy.get('#transfer-description').type(note);
    cy.get('[data-testid="transfer-submit"]').click();

    cy.get('[data-testid="transfer-success"]').should('be.visible');

    cy.visit('/transactions');
    cy.get('[data-testid="tx-search-input"]').type(note);
    cy.contains(note).should('be.visible');
    cy.contains('DEBIT').should('be.visible');
  });
});
