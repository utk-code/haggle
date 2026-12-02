# College FAQ Chatbot (Simple Dictionary Version)

keyword_responses = {
    ("admission",): "Admissions are based on eligibility criteria.",
    ("fees",): "Please contact the college office for fee details.",
    ("library",): "The college library is open from 9 AM to 5 PM.",
    ("department",): "Our department offers various engineering courses.",
    ("exam",): "Exam schedules are announced by the college."
}

intent_responses = {
    ("hi", "hello", "hey"): "Hello! Welcome to the college FAQ chatbot.",
    ("admission", "enroll", "apply"): "You can apply for admission through the college admission office.",
    ("fees", "payment", "fee"): "For fee details, contact the college office.",
    ("library", "books"): "The library provides books and study materials.",
    ("exam", "test", "paper"): "Exam details are available on the college notice board.",
    ("bye", "exit"): "Thank you! Goodbye."
}

# Pick which dictionary to use
bots = {"1": keyword_responses, "2": intent_responses}

print("COLLEGE FAQ CHATBOT")
print("1. Keyword Based")
print("2. Intent Based")
choice = input("Choose chatbot: ")

selected_bot = bots.get(choice)

if not selected_bot:
    print("Invalid choice!")
else:
    while True:
        question = input("\nYou: ").lower()

        if question == "exit":
            print("Chatbot: Goodbye!")
            break

        # Find matching answer
        reply = "Sorry, I don't know the answer."
        for keywords, answer in selected_bot.items():
            if any(word in question for word in keywords):
                reply = answer
                break

        print("Chatbot:", reply)
