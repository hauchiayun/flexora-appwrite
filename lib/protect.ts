import { Account } from "appwrite";

export const protectRoute = async (account: Account) => {
    try {
        const user = await account.get();
    } catch (error) {
        window.location.href = "/login";
        return;
    }

    window.location.href = "/dash";
};