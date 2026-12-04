export const emailTemplates = {

    otp: ({ otp }) => ({
        subject: "Verify Your Email Address",
        html: `
            <div style="font-family: Arial; padding: 20px;">
                <h2>Email Verification</h2>
                <p>Your OTP for email verification is:</p>
                <h1 style="color: #009b8c;">${otp}</h1>
                <p>This OTP is valid for 5 minutes.</p>
                <p>Please do not share this OTP with anyone.</p>
            </div>
        `
    }),

    order: ({ orderId, amount }) => ({
        subject: `Order Confirmation - ${orderId}`,
        html: `
            <h2>Order Confirmed!</h2>
            <p>Your order ID is ${orderId}.</p>
            <p>Order Amount: ₹${amount}</p>
        `
    }),

    welcome: ({ name }) => ({
        subject: "Welcome to Our Platform!",
        html: `
            <h2>Welcome ${name}!</h2>
            <p>Thank you for registering with us.</p>
        `
    })

};