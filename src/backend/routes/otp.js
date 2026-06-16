import express from 'express';

const router = express.Router();

// Generate 6-digit OTP
const generateOTP = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};

// Store OTPs in memory
const otpStore = new Map();

// Send OTP (Demo Mode - No actual SMS)
router.post('/send', (req, res) => {
    const { phoneNumber } = req.body;

    if (!phoneNumber || phoneNumber.length !== 10) {
        return res.status(400).json({ message: 'Valid 10-digit phone number required' });
    }

    const otp = generateOTP();

    // Store OTP with expiration
    otpStore.set(phoneNumber, {
        otp: otp,
        expiresAt: Date.now() + 5 * 60 * 1000, // 5 minutes
        attempts: 0
    });

    console.log(`📱 OTP generated for ${phoneNumber}: ${otp}`);

    // Return OTP in response for demo purposes
    res.json({
        success: true,
        message: 'OTP generated successfully',
        demoOtp: otp  // For demo only - remove in production
    });
});

// Verify OTP
router.post('/verify', (req, res) => {
    const { phoneNumber, otp } = req.body;

    const storedData = otpStore.get(phoneNumber);

    if (!storedData) {
        return res.status(400).json({ message: 'OTP expired or not requested' });
    }

    if (storedData.expiresAt < Date.now()) {
        otpStore.delete(phoneNumber);
        return res.status(400).json({ message: 'OTP expired. Please request again' });
    }

    if (storedData.attempts >= 3) {
        otpStore.delete(phoneNumber);
        return res.status(400).json({ message: 'Too many failed attempts' });
    }

    if (storedData.otp !== otp) {
        storedData.attempts++;
        otpStore.set(phoneNumber, storedData);
        return res.status(400).json({ message: 'Invalid OTP' });
    }

    // OTP verified successfully
    otpStore.delete(phoneNumber);
    res.json({ success: true, message: 'Phone number verified' });
});

// Resend OTP
router.post('/resend', (req, res) => {
    const { phoneNumber } = req.body;

    // Clear existing OTP
    otpStore.delete(phoneNumber);

    const otp = generateOTP();

    otpStore.set(phoneNumber, {
        otp: otp,
        expiresAt: Date.now() + 5 * 60 * 1000,
        attempts: 0
    });

    console.log(`📱 Resend OTP for ${phoneNumber}: ${otp}`);

    res.json({
        success: true,
        message: 'OTP resent successfully',
        demoOtp: otp
    });
});

export default router;