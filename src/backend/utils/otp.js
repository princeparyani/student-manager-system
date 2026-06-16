const generateOtp = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
}


const generateUniqueOtp = () => {
    const otp = Math.floor(100000 + Math.random() * 900000);
    const timeStamp = Date.now().toString().slice(-4);
    return otp.toString();
}

const isValidOTP = (otp) => {
    return /^\d{6}$/.test(otp);
};


module.exports = { generateOTP, generateUniqueOTP, isValidOTP };