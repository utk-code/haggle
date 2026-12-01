# College FAQ Chatbot

# Keyword-based chatbot
def keyword_chatbot(question):
    question = question.lower()

    if "admission" in question:
        return "Admissions are based on eligibility criteria."

    elif "fees" in question:
        return "Please contact the college office for fee details."

    elif "library" in question:
        return "The college library is open from 9 AM to 5 PM."

    elif "department" in question:
        return "Our department offers various engineering courses."

    elif "exam" in question:
        return "Exam schedules are announced by the college."

    else:
        return "Sorry, I don't know the answer."

# Intent-based chatbot
def intent_chatbot(question):
    question = question.lower()

    if any(word in question for word in ["hi", "hello", "hey"]):
        return "Hello! Welcome to the college FAQ chatbot."

    elif any(word in question for word in ["admission", "enroll", "apply"]):
        return "You can apply for admission through the college admission office."

    elif any(word in question for word in ["fees", "payment", "fee"]):
        return "For fee details, contact the college office."

    elif any(word in question for word in ["library", "books"]):
        return "The library provides books and study materials."

    elif any(word in question for word in ["exam", "test", "paper"]):
        return "Exam details are available on the college notice board."

    elif any(word in question for word in ["bye", "exit"]):
        return "Thank you! Goodbye."

    else:
        return "Sorry, I couldn't understand your question."

# Main program
print("COLLEGE FAQ CHATBOT")
print("1. Keyword Based")
print("2. Intent Based")

choice = input("Choose chatbot: ")

while True:
    question = input("\nYou: ")

    if question.lower() == "exit":
        print("Chatbot: Goodbye!")
        break

    if choice == "1":
        print("Chatbot:", keyword_chatbot(question))

    elif choice == "2":
        print("Chatbot:", intent_chatbot(question))

    else:
        print("Invalid choice!")
        break
