import { faker } from '@faker-js/faker'

export const generateRandomNumeric = (length: number): string => {
    return Math.floor(Math.random() * Math.pow(10, length)).toString().padStart(length, '0')
}

export const generateEmailAddress = (): string => {
    const name = faker.person.firstName().toLowerCase() 
    const number = generateRandomNumeric(3)
    return `${name}${number}@yopmail.com`
}






