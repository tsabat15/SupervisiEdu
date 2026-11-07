function getAcademicYear(date) {
    const targetDate = new Date(date);
    const month = targetDate.getMonth() + 1;
    const year = targetDate.getFullYear();

    return month < 7
        ? `${year - 1}/${year}`
        : `${year}/${year + 1}`;
}

console.log("Tahun ajaran :" + getAcademicYear("2026-01-01"))