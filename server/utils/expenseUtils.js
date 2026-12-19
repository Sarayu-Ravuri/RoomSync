// Convert rupees into integer paise
export const toPaise = (amount) => {
    if (
        !['string', 'number'].includes(typeof amount) ||
        !/^\d+(\.\d{1,2})?$/.test(String(amount))
    ) {
        return null;
    }

    const paise = Math.round(Number(amount) * 100);

    if (!Number.isSafeInteger(paise) ||
        paise <= 0 ||
        paise > 1000000000) {
        return null;
    }

    return paise;
};

// Split expenses equally
export const splitEqually = (amount, members) => {
    const share = Math.floor(amount / members.length);
    const remainder = amount % members.length;

    return members.map((member, index) => ({
        userId: member,
        amount: share + (index < remainder ? 1 : 0)
    }));
};

// Calculate household member balances
export const calculateBalances = (
    members,
    expenses,
    settlements
) => {
    const balances = {};

    members.forEach(member => {
        balances[String(member)] = 0;
    });

    expenses.forEach(expense => {
        balances[String(expense.paidBy)] += expense.amount;

        expense.splits.forEach(split => {
            balances[String(split.userId)] -= split.amount;
        });
    });

    settlements.forEach(settlement => {
        balances[String(settlement.paidBy)] += settlement.amount;
        balances[String(settlement.paidTo)] -= settlement.amount;
    });

    return Object.entries(balances).map(
        ([userId, balance]) => ({
            userId,
            balance
        })
    );
};

// Suggest payments between debtors and creditors
export const suggestPayments = (balances) => {
    const debtors = balances
        .filter(member => member.balance < 0)
        .map(member => ({
            ...member,
            balance: -member.balance
        }))
        .sort((a, b) => b.balance - a.balance);

    const creditors = balances
        .filter(member => member.balance > 0)
        .map(member => ({ ...member }))
        .sort((a, b) => b.balance - a.balance);

    const payments = [];

    let i = 0;
    let j = 0;

    while (i < debtors.length && j < creditors.length) {
        const amount = Math.min(
            debtors[i].balance,
            creditors[j].balance
        );

        payments.push({
            paidBy: debtors[i].userId,
            paidTo: creditors[j].userId,
            amount
        });

        debtors[i].balance -= amount;
        creditors[j].balance -= amount;

        if (debtors[i].balance === 0) i++;
        if (creditors[j].balance === 0) j++;
    }

    return payments;
};