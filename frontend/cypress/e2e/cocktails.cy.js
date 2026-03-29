describe('Cocktail List', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('displays the cocktail list', () => {
    cy.contains('Cocktails List');
    cy.get('[role="list"] [role="link"]').should('have.length.greaterThan', 0);
  });

  it('searches cocktails and filters results', () => {
    cy.get('[role="list"] [role="link"]').should('have.length.greaterThan', 0);

    cy.get('input#search').type('mojito');
    cy.wait(500);
    cy.get('[role="list"] [role="link"]').should('have.length.greaterThan', 0);
    cy.get('[role="list"] [role="link"]').should('have.length.lessThan', 15);
  });

  it('clears search results when clearing the search field', () => {
    cy.get('input#search').type('mojito');
    cy.wait(500);
    cy.get('[role="list"] [role="link"]').its('length').then((filteredCount) => {
      cy.get('input#search').clear();
      cy.wait(500);
      cy.get('[role="list"] [role="link"]').should('have.length.gte', filteredCount);
    });
  });

  it('navigates to cocktail detail page', () => {
    cy.get('[role="list"] [role="link"]').first().click();
    cy.contains('Cocktail Details');
    cy.url().should('match', /\/cocktails\/\d+/);
  });
});

describe('Cocktail Detail', () => {
  beforeEach(() => {
    cy.visit('/');
    cy.get('[role="list"] [role="link"]').first().click();
  });

  it('displays cocktail information', () => {
    cy.contains('Cocktail Details');
    cy.contains('€');
  });

  it('has an edit link', () => {
    cy.contains('Edit').should('exist');
  });

  it('has a back to list link', () => {
    cy.contains('Back to list').click();
    cy.url().should('eq', Cypress.config().baseUrl + '/');
  });
});

describe('Create Cocktail', () => {
  beforeEach(() => {
    cy.visit('/new');
  });

  it('shows validation errors on empty submit', () => {
    cy.contains('button', 'Submit').click();
    cy.contains('Title is required');
    cy.contains('Description is required');
  });

  it('creates a new cocktail and redirects', () => {
    const name = `Test Cocktail ${Date.now()}`;
    cy.get('input#title').type(name);
    cy.get('input#price').type('5.50');
    cy.get('textarea#description').type('A test cocktail for E2E');
    cy.contains('button', 'Submit').click();

    cy.url({ timeout: 5000 }).should('eq', Cypress.config().baseUrl + '/');
  });

  it('shows error on duplicate cocktail name', () => {
    cy.get('input#title').type('Nojito');
    cy.get('input#price').type('4');
    cy.get('textarea#description').type('Duplicate test');
    cy.contains('button', 'Submit').click();

    cy.contains('cocktail with this title already exists');
  });
});

describe('Edit Cocktail', () => {
  it('loads existing cocktail data and updates it', () => {
    cy.visit('/');
    cy.get('[role="list"] [role="link"]').first().click();
    cy.contains('Cocktail Details');

    cy.get('[role="list"] [role="link"]').should('not.exist');
    cy.contains('Edit').click();
    cy.url().should('match', /\/cocktails\/\d+\/edit/);

    cy.get('input#title').invoke('val').then((originalTitle) => {
      cy.get('input#title').clear().type(originalTitle);
      cy.contains('button', 'Save').click();

      cy.url({ timeout: 5000 }).should('match', /\/cocktails\/\d+$/);
      cy.contains('Cocktail Details');
    });
  });

  it('shows validation error when title is cleared', () => {
    cy.visit('/');
    cy.get('[role="list"] [role="link"]').first().click();
    cy.contains('Edit').click();

    cy.get('input#title').clear();
    cy.contains('button', 'Save').click();
    cy.contains('Title is required');
  });
});
