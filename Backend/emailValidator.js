/**
 * Context-Free Grammar Email Validator
 * 
 * This module implements a rigorous CFG-based email parser according to a 
 * simplified subset of RFC 5322 standards. The implementation demonstrates
 * formal language theory through recursive descent parsing.
 * 
 * GRAMMAR DEFINITION:
 * ==================
 * 
 * S             → localpart "@" domain
 * localpart     → dotstring | quoted_string  
 * dotstring     → atom ( "." atom )*
 * atom          → atomchar+
 * atomchar      → ALPHA | DIGIT | allowed_special
 * quoted_string → '"' qcontent '"'
 * qcontent      → ( qchar | escaped_char )*
 * qchar         → any_char_except_quote_and_backslash
 * escaped_char  → "\" any_char
 * domain        → label ( "." label )*
 * label         → letdig ( letdig | hyphen )* letdig | letdig
 * letdig        → ALPHA | DIGIT
 * 
 * TERMINAL SYMBOLS:
 * ALPHA = [a-zA-Z]
 * DIGIT = [0-9] 
 * allowed_special = [!#$%&'*+\-/=?^_`{|}~]  (RFC 5322 atext specials)
 * hyphen = [-]
 * 
 * LENGTH CONSTRAINTS (RFC 5322):
 * - Local part: ≤ 64 characters
 * - Domain: ≤ 255 characters  
 * - Domain labels: ≤ 63 characters each
 */

class EmailCFGParser {
    constructor() {
        // Terminal character classes based on RFC 5322
        this.ALPHA = /[a-zA-Z]/;
        this.DIGIT = /[0-9]/;
        this.ALLOWED_SPECIAL = /[!#$%&'*+\-\/=?^_`{|}~]/; // RFC 5322 atext specials
        this.LETDIG = /[a-zA-Z0-9]/;
        
        // Parser state
        this.input = '';
        this.position = 0;
        this.errors = [];
        this.parsed = null;
    }

    /**
     * Main validation entry point
     * Production: S → localpart "@" domain
     */
    validateEmail(email) {
        this.reset(email);
        
        if (!email || email.trim() === '') {
            this.addError('Email address cannot be empty');
            return this.getResult();
        }

        // Remove any leading/trailing whitespace
        this.input = email.trim();
        
        // Check for basic structural violations first
        this.checkStructuralViolations();
        
        // Parse according to grammar if no structural violations
        if (this.errors.length === 0) {
            this.parseEmailAddress();
        }
        
        return this.getResult();
    }

    /**
     * Reset parser state
     */
    reset(email) {
        this.input = email || '';
        this.position = 0;
        this.errors = [];
        this.parsed = null;
    }

    /**
     * Check for structural violations before detailed parsing
     */
    checkStructuralViolations() {
        // Check for multiple @ symbols
        const atCount = (this.input.match(/@/g) || []).length;
        if (atCount === 0) {
            this.addError('Email address must contain exactly one "@" symbol');
            return;
        } else if (atCount > 1) {
            this.addError('Multiple "@" symbols detected');
            return;
        }

        // Check for consecutive dots
        if (/\.{2,}/.test(this.input)) {
            const beforeAt = this.input.split('@')[0];
            const afterAt = this.input.split('@')[1];
            
            if (/\.{2,}/.test(beforeAt)) {
                this.addError('Consecutive dots detected in local-part');
            }
            if (/\.{2,}/.test(afterAt)) {
                this.addError('Consecutive dots detected in domain');
            }
        }

        // Check for leading/trailing dots
        const [localpart, domain] = this.input.split('@');
        
        if (localpart.startsWith('.')) {
            this.addError('Local-part cannot begin with a dot');
        }
        if (localpart.endsWith('.')) {
            this.addError('Local-part cannot end with a dot');
        }
        if (domain && domain.startsWith('.')) {
            this.addError('Domain cannot begin with a dot');
        }
        if (domain && domain.endsWith('.')) {
            this.addError('Domain cannot end with a dot');
        }
    }

    /**
     * Production: S → localpart "@" domain  
     */
    parseEmailAddress() {
        const atIndex = this.input.indexOf('@');
        
        if (atIndex === -1) {
            this.addError('Email address must contain exactly one "@" symbol');
            return;
        }

        const localpart = this.input.substring(0, atIndex);
        const domain = this.input.substring(atIndex + 1);

        // Parse components
        const locResult = this.parseLocalPart(localpart);
        const domResult = this.parseDomain(domain);

        if (locResult.valid && domResult.valid) {
            this.parsed = {
                localpart: locResult.parsed,
                domain: domResult.parsed,
                original: this.input
            };
        }
    }

    /**
     * Production: localpart → dotstring | quoted_string
     */
    parseLocalPart(localpart) {
        if (!localpart) {
            this.addError('Local-part cannot be empty');
            return { valid: false };
        }

        // Check length constraint (RFC 5322)
        if (localpart.length > 64) {
            this.addError('Local-part exceeds maximum length of 64 characters');
        }

        // Determine if quoted string or dot string
        if (localpart.startsWith('"') && localpart.endsWith('"')) {
            return this.parseQuotedString(localpart);
        } else {
            return this.parseDotString(localpart);
        }
    }

    /**
     * Production: dotstring → atom ( "." atom )*
     */
    parseDotString(dotstring) {
        const atoms = dotstring.split('.');
        let parsed = { type: 'dotstring', atoms: [] };

        for (let i = 0; i < atoms.length; i++) {
            const atom = atoms[i];
            
            if (atom === '') {
                // This case is handled by structural violation checks
                continue;
            }

            const atomResult = this.parseAtom(atom);
            if (atomResult.valid) {
                parsed.atoms.push(atomResult.parsed);
            }
        }

        return { valid: this.errors.length === 0, parsed };
    }

    /**
     * Production: atom → atomchar+
     */
    parseAtom(atom) {
        if (!atom) {
            this.addError('Atom cannot be empty');
            return { valid: false };
        }

        let parsed = { type: 'atom', value: atom, chars: [] };

        for (let i = 0; i < atom.length; i++) {
            const char = atom[i];
            
            if (this.isAtomChar(char)) {
                parsed.chars.push(char);
            } else {
                this.addError(`Invalid character '${char}' found in local-part`);
            }
        }

        return { valid: this.errors.length === 0, parsed };
    }

    /**
     * Production: quoted_string → '"' qcontent '"'
     */
    parseQuotedString(quotedString) {
        if (quotedString.length < 2) {
            this.addError('Quoted string must have opening and closing quotes');
            return { valid: false };
        }

        const content = quotedString.substring(1, quotedString.length - 1);
        let parsed = { type: 'quoted_string', content: content };

        // Basic quoted content validation
        let i = 0;
        while (i < content.length) {
            const char = content[i];
            
            if (char === '\\' && i + 1 < content.length) {
                // Escaped character - skip next char
                i += 2;
            } else if (char === '"') {
                this.addError('Unescaped quote character in quoted string');
                i++;
            } else {
                i++;
            }
        }

        return { valid: this.errors.length === 0, parsed };
    }

    /**
     * Production: domain → label ( "." label )*
     */
    parseDomain(domain) {
        if (!domain) {
            this.addError('Domain cannot be empty');
            return { valid: false };
        }

        // Check length constraint (RFC 5322)
        if (domain.length > 255) {
            this.addError('Domain exceeds maximum length of 255 characters');
        }

        const labels = domain.split('.');
        let parsed = { type: 'domain', labels: [] };

        // Check minimum labels (at least 2 for TLD)
        if (labels.length < 2) {
            this.addError('Domain must contain at least one dot (missing TLD)');
        }

        for (let i = 0; i < labels.length; i++) {
            const label = labels[i];
            
            if (label === '') {
                // This case is handled by structural violation checks
                continue;
            }

            const labelResult = this.parseLabel(label);
            if (labelResult.valid) {
                parsed.labels.push(labelResult.parsed);
            }
        }

        return { valid: this.errors.length === 0, parsed };
    }

    /**
     * Production: label → letdig ( letdig | hyphen )* letdig | letdig
     * Simplified: label must start and end with letdig, can contain hyphens in middle
     */
    parseLabel(label) {
        if (!label) {
            this.addError('Domain label cannot be empty');
            return { valid: false };
        }

        // Check length constraint (RFC 1035)
        if (label.length > 63) {
            this.addError(`Domain label '${label}' exceeds maximum length of 63 characters`);
        }

        // Check start and end constraints
        if (!this.isLetDig(label[0])) {
            if (label[0] === '-') {
                this.addError(`Domain label '${label}' cannot begin with hyphen`);
            } else {
                this.addError(`Domain label '${label}' must begin with letter or digit`);
            }
        }

        if (label.length > 1 && !this.isLetDig(label[label.length - 1])) {
            if (label[label.length - 1] === '-') {
                this.addError(`Domain label '${label}' cannot end with hyphen`);
            } else {
                this.addError(`Domain label '${label}' must end with letter or digit`);
            }
        }

        // Check all characters
        let parsed = { type: 'label', value: label };
        
        for (let i = 0; i < label.length; i++) {
            const char = label[i];
            
            if (!this.isLetDig(char) && char !== '-') {
                this.addError(`Invalid character '${char}' in domain label '${label}'`);
            }
        }

        return { valid: this.errors.length === 0, parsed };
    }

    /**
     * Terminal: atomchar → ALPHA | DIGIT | allowed_special
     */
    isAtomChar(char) {
        return this.ALPHA.test(char) || 
               this.DIGIT.test(char) || 
               this.ALLOWED_SPECIAL.test(char);
    }

    /**
     * Terminal: letdig → ALPHA | DIGIT
     */
    isLetDig(char) {
        return this.LETDIG.test(char);
    }

    /**
     * Add error to collection
     */
    addError(message) {
        if (!this.errors.includes(message)) {
            this.errors.push(message);
        }
    }

    /**
     * Get final validation result
     */
    getResult() {
        return {
            valid: this.errors.length === 0,
            errors: [...this.errors],
            parsed: this.parsed
        };
    }
}

// Export validator function
function validateEmail(email) {
    const parser = new EmailCFGParser();
    return parser.validateEmail(email);
}

module.exports = { validateEmail, EmailCFGParser };
