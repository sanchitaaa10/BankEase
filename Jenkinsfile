pipeline {
    agent any

    environment {
        PATH = "/opt/homebrew/bin:/usr/local/bin:${env.PATH}"
        NODE_ENV = "test"
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Install Dependencies') {
            steps {
                sh '''
                    cd backend && npm install
                    cd ../frontend && npm install
                '''
            }
        }

        stage('Syntax Check & Frontend Build') {
            steps {
                sh '''
                    cd backend && node --check server.js
                    cd ../frontend && npm run build
                '''
            }
        }

        stage('Verify Running App Services') {
            steps {
                sh '''
                    curl -sf http://localhost:5001/api/health
                    curl -sf http://localhost:5173 > /dev/null
                '''
            }
        }

        stage('Selenium TestNG Suite (5 Tests)') {
            steps {
                sh '''
                    cd tests/selenium-java
                    mvn test -Dheadless=true
                '''
            }
        }

        stage('Cypress E2E Test (1 Test)') {
            steps {
                sh '''
                    unset ELECTRON_RUN_AS_NODE
                    cd tests/cypress
                    npm install
                    npx cypress run
                '''
            }
        }

        stage('JMeter Load Test (100 Users)') {
            steps {
                sh '''
                    cd tests/jmeter
                    rm -rf results.jtl report
                    jmeter -n -t BankEase_100_Users.jmx -l results.jtl -e -o report
                '''
            }
        }
    }

    post {
        always {
            junit allowEmptyResults: true, testResults: 'tests/selenium-java/target/surefire-reports/*.xml'
            archiveArtifacts artifacts: 'tests/jmeter/report/**/*', allowEmptyArchive: true
        }
        success {
            echo 'BankEase CI/CD Pipeline completed: Build + 5 Selenium + 1 Cypress + 100-User JMeter passed!'
        }
        failure {
            echo 'BankEase CI/CD Pipeline failed. Check stage logs for details.'
        }
    }
}
