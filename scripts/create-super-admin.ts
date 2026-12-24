
import { PrismaClient } from "@prisma/client";
import { hash } from "bcrypt";
import { randomBytes } from "crypto";

const prisma = new PrismaClient();

async function main() {
  const email = "olendeb@yahoo.com";
  const username = "obzolende_admin";
  const phone = "0788548244";

  // Prevent accidentally overwriting an existing account.
  const existingUser = await prisma.user.findFirst({
    where: {
      OR: [
        { email },
        { username },
        { phone },
      ],
    },
    select: {
      id: true,
      email: true,
      username: true,
      phone: true,
    },
  });

  if (existingUser) {
    throw new Error(
      "An account already uses this email, username, or phone. No changes were made."
    );
  }

  // Generate a strong random password.
  const generatedPassword = randomBytes(24).toString("base64url");

  // Hash the password using the same bcrypt library as login.
  const hashedPassword = await hash(generatedPassword, 12);

  const admin = await prisma.user.create({
    data: {
      firstName: "Obzolende",
      lastName: "Administrator",
      username,
      email,
      phone,
      password: hashedPassword,
      role: "SUPER_ADMIN",
      status: "ACTIVE",
      emailVerified: false,
      phoneVerified: false,
    },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      username: true,
      email: true,
      role: true,
      status: true,
    },
  });

  console.log("\nSUPER ADMIN ACCOUNT CREATED SUCCESSFULLY\n");
  console.log("Email:", admin.email);
  console.log("Username:", admin.username);
  console.log("Role:", admin.role);
  console.log("Status:", admin.status);
  console.log("Generated password:", generatedPassword);
  console.log("\nSAVE THIS PASSWORD SECURELY. It will not be displayed again.\n");
}

main()
  .catch((error) => {
    console.error("Administrator creation failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
