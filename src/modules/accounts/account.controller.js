import { randomInt } from "node:crypto";
import prisma from "../../config/database.js";
import { createAccountSchema } from "./account.validation.js";

// Generate a unique 10-digit account number
const generateAccountNumber = async () => {
  for (let attempt = 0; attempt < 5; attempt++) {
    const accountNumber = randomInt(
      1_000_000_000,
      10_000_000_000
    ).toString();

    const existingAccount = await prisma.account.findUnique({
      where: { accountNumber },
    });

    if (!existingAccount) {
      return accountNumber;
    }
  }

  throw new Error("Unable to generate a unique account number");
};

// Create bank account
export const createAccount = async (req, res) => {
  try {
    // Validate request body
    const validation = createAccountSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    // Get customer profile using authenticated user ID
    const customer = await prisma.customer.findUnique({
      where: {
        userId: req.user.userId,
      },
    });

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer profile not found",
      });
    }

    // Generate account number
    const accountNumber = await generateAccountNumber();

    // Create account
    const account = await prisma.account.create({
      data: {
        accountNumber,
        accountName: `${customer.firstName} ${customer.lastName}`,
        accountType: validation.data.accountType ?? "SAVINGS",
        customerId: customer.id,
      },
      select: {
        id: true,
        accountNumber: true,
        accountName: true,
        accountType: true,
        balance: true,
        status: true,
        createdAt: true,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Bank account created successfully",
      data: account,
    });
  } catch (error) {
    console.error("Account creation error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};