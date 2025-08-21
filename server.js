require('dotenv').config();

const http = require('http');
const nodemailer = require('nodemailer');
const { URLSearchParams } = require('url');

const PORT = process.env.PORT || 3000;
const awsUser = process.env.AWS_SES_USER;
const awsPass = process.env.AWS_SES_PASS;
const verifiedFromEmail = process.env.VERIFIED_EMAIL;
const mailList = process.env.MAIL_LIST;

const transporter = nodemailer.createTransport({
    host: "email-smtp.ap-south-1.amazonaws.com",
    port: 587,
    secure: false,
    auth: {
        user: awsUser,
        pass: awsPass,
    },
});

const server = http.createServer((req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
    }

    if (req.method === 'POST' && req.url === '/submit-form') {
        let body = '';

        req.on('data', chunk => {
            body += chunk.toString();
        });

        req.on('end', () => {
            try {
                const formData = new URLSearchParams(body);
                const name = formData.get('name');
                const email = formData.get('email');
                const businessType = formData.get('typeOfBusiness');
                const contactNo = formData.get('contactNo');

                if (!name || !email || !businessType || !contactNo) {
                    res.writeHead(400, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ message: 'Missing form data' }));
                    return;
                }

                const mailOptions = {
                    from: verifiedFromEmail,
                    to: mailList,
                    subject: 'New Demo Request',
                    html: `
                        <h1>New Demo Request</h1>
                        <p><b>Name:</b> ${name}</p>
                        <p><b>Email:</b> ${email}</p>
                        <p><b>Type of Business:</b> ${businessType}</p>
                        <p><b>Contact No:</b> ${contactNo}</p>
                    `,
                };

                transporter.sendMail(mailOptions, (error, info) => {
                    if (error) {
                        console.error('Error sending email:', error);
                        res.writeHead(500, { 'Content-Type': 'application/json' });
                        res.end(JSON.stringify({ message: 'Error sending email' }));
                    } else {
                        console.log('Email sent:', info.response);
                        res.writeHead(200, { 'Content-Type': 'application/json' });
                        res.end(JSON.stringify({ message: 'Form submitted successfully' }));
                    }
                });

            } catch (error) {
                console.error('Error parsing form data:', error);
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ message: 'Invalid form data' }));
            }
        });

    } else {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: 'Not Found' }));
    }
});

server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});