describe('The GSA footer', () => {
    const requiredLinks = [
        ['About GSA', 'https://www.gsa.gov/about-gsa'],
        ['Accessibility statement', 'https://www.gsa.gov/website-information/accessibility-statement'],
        ['FOIA requests', 'https://www.gsa.gov/reference/freedom-of-information-act-foia'],
        ['No FEAR Act data', 'https://www.gsa.gov/reference/civil-rights-programs/the-no-fear-act'],
        ['Office of the Inspector General', 'https://www.gsaig.gov'],
        ['Performance reports', 'https://www.gsa.gov/about-gsa/newsroom/budget-and-performance'],
        ['Privacy policy', 'https://www.gsa.gov/website-information/website-policies#privacy'],
    ];

    ['/', '/about/', '/404.html'].forEach((path) => {
        describe(`on ${path}`, () => {
            before(() => {
                cy.visit(path, { failOnStatusCode: false });
            });

            it('is a single contentinfo landmark with the GSA seal and wording', () => {
                cy.get('footer').should('have.length', 1);
                cy.get('footer').within(() => {
                    cy.get('img[alt="GSA seal"]')
                        .should('be.visible')
                        .and('have.attr', 'src')
                        .and('match', /\/gsa-seal-white\.svg$/);
                    cy.get('.usa-identifier__identity-domain').should('have.text', 'data.gov');
                    cy.get('.usa-identifier__identity-disclaimer').should(
                        'contain.text',
                        'Powered by the U.S. General Services Administration',
                    );
                });
            });

            it('has no old GSA wording, TTS text or starmark', () => {
                cy.get('footer').should('not.contain.text', 'An official website of the GSA');
                cy.get('footer').should('not.contain.text', 'Technology Transformation Services');
                cy.get('img[src*="starmark"]').should('not.exist');
            });

            it('lists the required links in order', () => {
                cy.get('footer nav[aria-label="Important links"] a').then(($links) => {
                    const found = [...$links].map((link) => [link.textContent.replace(/\s+/g, ' ').trim(), link.getAttribute('href')]);
                    expect(found).to.deep.equal(requiredLinks);
                });
            });

            it('links to USA.gov', () => {
                cy.get('footer').should(
                    'contain.text',
                    'Looking for U.S. government information and services?',
                );
                cy.contains('footer a', 'Visit USA.gov').should('have.attr', 'href', 'https://www.usa.gov/');
            });
        });
    });

    it('serves the GSA seal from the site origin', () => {
        cy.request('/gsa-seal-white.svg').then((response) => {
            expect(response.status).to.eq(200);
            expect(response.headers['content-type']).to.include('image/svg+xml');
        });
    });

    [320, 375, 1440].forEach((width) => {
        it(`does not scroll sideways at ${width}px`, () => {
            cy.viewport(width, 800);
            cy.visit('/');
            cy.get('footer').should('be.visible');
            cy.document().then((doc) => {
                expect(doc.documentElement.scrollWidth).to.be.at.most(doc.documentElement.clientWidth);
            });
        });
    });

    [375, 1440].forEach((width) => {
        it(`ends at the bottom of a short page at ${width}px`, () => {
            cy.viewport(width, 1400);
            cy.visit('/404.html', { failOnStatusCode: false });
            cy.get('footer')
                .should('be.visible')
                .then(($footer) => {
                    const gap = Cypress.$(cy.state('window')).height() - $footer[0].getBoundingClientRect().bottom;
                    expect(Math.abs(gap)).to.be.at.most(1);
                });
        });
    });
});
