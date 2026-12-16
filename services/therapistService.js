// services/therapistService.js

const bcrypt = require('bcryptjs');
const TherapistDataAccess = require('../dataAccess/therapistDataAccess');

const SALT_ROUNDS = 10;

// Accounts created before hashing was added still hold a plain-text password.
function isBcryptHash(value) {
    return typeof value === 'string' && /^\$2[aby]\$\d{2}\$/.test(value);
}

// Never send the stored password (or its hash) back to the client.
function withoutPassword(therapist) {
    const { password, ...rest } = therapist;
    return rest;
}

class TherapistService {
    static async registerTherapist(therapistData) {
        const hashedPassword = await bcrypt.hash(therapistData.password, SALT_ROUNDS);
        return await TherapistDataAccess.addTherapist({ ...therapistData, password: hashedPassword });
    }

    static async loginTherapist(email, password) {
        const therapist = await TherapistDataAccess.getTherapistByEmail(email);
        if (!therapist || typeof password !== 'string') {
            return null;
        }

        if (isBcryptHash(therapist.password)) {
            const matches = await bcrypt.compare(password, therapist.password);
            return matches ? withoutPassword(therapist) : null;
        }

        // Legacy plain-text password: check it once, then replace it with a hash.
        if (therapist.password === password) {
            const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
            await TherapistDataAccess.updateTherapistPassword(therapist.therapist_id, hashedPassword);
            return withoutPassword(therapist);
        }
        return null;
    }

    static async updateTherapistName(therapistId, newName) {
        const therapist = await TherapistDataAccess.updateTherapistName(therapistId, newName);
        return therapist ? withoutPassword(therapist) : null;
    }

}

module.exports = TherapistService;
