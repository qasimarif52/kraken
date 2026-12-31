
function normalizeLedger(entries) {
    const groups = new Map();

    for (const entry of entries) {
        const referenceId = entry.referenceId;

        if (!groups.has(referenceId)) {
            groups.set(referenceId, []);
        }

        const currentGroup = groups.get(referenceId);
        currentGroup.push(entry);
    }

    const transactions = [];

    for (const [referenceId, group] of groups) {
        const transaction = {
            id: `kraken:${referenceId}`,
            transaction_type: "other",
            date: new Date(group[0].timestamp).toISOString(),
            parts: [],
            fees: [],
            provider_ids: []
        };

        for (const entry of group) {
            const direction = entry.direction === "in" ? "received" : "sent";

            const part = {
                direction: direction,
                ticker: entry.currency,
                amount: entry.amount
            };

            transaction.parts.push(part);

            transaction.provider_ids.push(entry.id);

            if (entry.fee && entry.fee.cost > 0) {
                const fee = {
                    ticker: entry.fee.currency,
                    amount: entry.fee.cost
                };

                transaction.fees.push(fee);
            }
        }

        transactions.push(transaction);
    }

    return transactions;
}

module.exports = { normalizeLedger };
