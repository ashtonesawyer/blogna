/*
Verifies the token, checks that the account exists, and then makes the public account
details available for protected handlers. 
*/
import jwt from 'jsonwebtoken';
import * as dotenv from 'dotenv';
import db from '../db.js';

dotenv.config();

const authJWT = async function authenticateJWT(req, res, next) {
  const token = req.cookies?.session;

  if (!token) {
    return res.status(401).json({ msg: 'Access denied. No token provided.' });
  }

  try {
    const decodedUser = jwt.verify(token, process.env.JWT_SECRET, {
      issuer: 'blogna-api',
      audience: 'blogna',
      algorithms: ['HS256'],
    });

    const subject = decodedUser?.sub;
    const userId = Number(subject);

    //Account IDs = Positive PostgreSQL integers
    if (
      typeof subject !== 'string' ||
      !/^[1-9]\d*$/.test(subject) ||
      !Number.isSafeInteger(userId) ||
      userId > 2_147_483_647
    ) {
      return res.status(401).json({ msg: 'Please sign in again.' });
    }

    //Valid token must still belong to an existing account
    const user = await db('users').select('id', 'email', 'fullname').where('id', userId).first();

    if (!user) {
      return res.status(401).json({ msg: 'Please sign in again.' });
    }

    //Existing handlers can continue reading the verified claims
    req.user = decodedUser;

    //Protected handlers can reuse the retrieved public account details
    req.account = {
      id: user.id,
      email: user.email,
      fullname: user.fullname,
    };

    return next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return res.status(401).json({ msg: 'invalid or expired token' });
    }

    return next(error);
  }
};

export default authJWT;
