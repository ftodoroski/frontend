const getRandomProgram = (programs, excludeId) => {
    if (!Array.isArray(programs) || programs.length === 0) return null;

    const eligiblePrograms = programs.filter(
        (program) => program.id !== excludeId
    );

    if (eligiblePrograms.length === 0) return null;

    const randomIndex = Math.floor(Math.random() * eligiblePrograms.length);
    return eligiblePrograms[randomIndex];
};

export default getRandomProgram;