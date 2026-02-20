/**
 * Test de l'Application en Direct (npm run dev)
 * Teste l'API en cours d'exécution sur http://localhost:3000
 */

async function testLiveApplication() {
    console.log('🌐 TEST DE L\'APPLICATION EN DIRECT\n')
    console.log('='.repeat(70))
    console.log('URL: http://localhost:3000')
    console.log('Date:', new Date().toLocaleString('fr-FR'))
    console.log('='.repeat(70))

    const tests = []

    // Test 1: Vérifier que le serveur répond
    console.log('\n📡 Test 1: Vérification du serveur...')
    try {
        const response = await fetch('http://localhost:3000')
        if (response.ok) {
            console.log('✅ Serveur accessible (Status:', response.status, ')')
            tests.push({ name: 'Server Accessible', passed: true })
        } else {
            console.log('❌ Serveur inaccessible (Status:', response.status, ')')
            tests.push({ name: 'Server Accessible', passed: false })
        }
    } catch (error) {
        console.log('❌ Erreur de connexion:', error.message)
        tests.push({ name: 'Server Accessible', passed: false, error: error.message })
    }

    // Test 2: Vérifier l'API des moyens de paiement
    console.log('\n💳 Test 2: API des moyens de paiement...')
    try {
        const response = await fetch('http://localhost:3000/api/paymaster/methods')
        const data = await response.json()

        if (response.ok && data.success && data.methods) {
            console.log('✅ API des moyens de paiement fonctionne')
            console.log('   Méthodes disponibles:', data.methods.length)

            const methodNames = data.methods.map(m => m.name).join(', ')
            console.log('   Méthodes:', methodNames)

            tests.push({ name: 'Payment Methods API', passed: true })
        } else {
            console.log('❌ API des moyens de paiement échouée')
            tests.push({ name: 'Payment Methods API', passed: false })
        }
    } catch (error) {
        console.log('❌ Erreur:', error.message)
        tests.push({ name: 'Payment Methods API', passed: false, error: error.message })
    }

    // Test 3: Vérifier l'API des courses (GET)
    console.log('\n🚗 Test 3: API des courses (GET)...')
    try {
        const response = await fetch('http://localhost:3000/api/rides')
        const data = await response.json()

        if (response.ok) {
            console.log('✅ API GET /api/rides fonctionne')
            console.log('   Rides retournés:', data.rides ? data.rides.length : 0)
            tests.push({ name: 'Rides API GET', passed: true })
        } else {
            console.log('⚠️  API GET /api/rides:', response.status)
            tests.push({ name: 'Rides API GET', passed: false })
        }
    } catch (error) {
        console.log('❌ Erreur:', error.message)
        tests.push({ name: 'Rides API GET', passed: false, error: error.message })
    }

    // Test 4: Tester la création d'une course (simulation)
    console.log('\n📝 Test 4: Création de course (simulation)...')
    console.log('   Note: Ce test nécessite une authentification')

    try {
        const rideData = {
            clientId: 'test-client-id',
            pickupLat: 14.7167,
            pickupLng: -17.4677,
            pickupAddress: 'Test Pickup',
            dropoffLat: 14.7267,
            dropoffLng: -17.4777,
            dropoffAddress: 'Test Dropoff',
            type: 'VTC_AXEL',
            paymentMethod: 'WAVE',
            estimatedDuration: 15
        }

        const response = await fetch('http://localhost:3000/api/rides', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-test-bypass': 'true'
            },
            body: JSON.stringify(rideData)
        })

        const data = await response.json()

        if (response.ok && data.ride) {
            console.log('✅ Création de course fonctionne')
            console.log('   Ride ID:', data.ride.id)
            console.log('   Payment ID:', data.payment ? data.payment.id : 'N/A')
            console.log('   Moyen de paiement:', data.ride.paymentMethod)

            if (data.payment) {
                console.log('   ✅ Paiement créé automatiquement')
                console.log('   Montant:', data.payment.amount, 'FCFA')
                console.log('   Frais:', data.payment.fees ?
                    `Wave: ${data.payment.fees.waveFee}, Orange: ${data.payment.fees.orangeFee}, Stripe: ${data.payment.fees.stripeFee}` :
                    'N/A')
            }

            tests.push({ name: 'Ride Creation with Payment', passed: true })
        } else {
            console.log('⚠️  Création échouée:', data.error || 'Erreur inconnue')
            tests.push({ name: 'Ride Creation with Payment', passed: false, error: data.error })
        }
    } catch (error) {
        console.log('❌ Erreur:', error.message)
        tests.push({ name: 'Ride Creation with Payment', passed: false, error: error.message })
    }

    // Test 5: Vérifier l'API Paymaster
    console.log('\n💰 Test 5: API Paymaster...')
    try {
        const response = await fetch('http://localhost:3000/api/paymaster', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                action: 'status',
                paymentId: 'test-payment-id'
            })
        })

        const data = await response.json()

        // On s'attend à une erreur car le payment n'existe pas, mais l'API doit répondre
        if (response.status === 404 || response.status === 400) {
            console.log('✅ API Paymaster répond correctement')
            console.log('   Status:', response.status)
            tests.push({ name: 'Paymaster API', passed: true })
        } else if (response.ok) {
            console.log('✅ API Paymaster fonctionne')
            tests.push({ name: 'Paymaster API', passed: true })
        } else {
            console.log('⚠️  API Paymaster:', response.status)
            tests.push({ name: 'Paymaster API', passed: false })
        }
    } catch (error) {
        console.log('❌ Erreur:', error.message)
        tests.push({ name: 'Paymaster API', passed: false, error: error.message })
    }

    // Rapport final
    console.log('\n' + '='.repeat(70))
    console.log('📊 RAPPORT FINAL')
    console.log('='.repeat(70))

    const passed = tests.filter(t => t.passed).length
    const failed = tests.filter(t => !t.passed).length
    const total = tests.length
    const percentage = Math.round((passed / total) * 100)

    console.log(`\n✅ Tests réussis: ${passed}/${total}`)
    console.log(`❌ Tests échoués: ${failed}/${total}`)
    console.log(`📈 Taux de réussite: ${percentage}%`)

    if (failed > 0) {
        console.log('\n❌ Tests échoués:')
        tests.filter(t => !t.passed).forEach(t => {
            console.log(`   - ${t.name}: ${t.error || 'Échec'}`)
        })
    }

    console.log('\n' + '='.repeat(70))

    if (percentage === 100) {
        console.log('🎉 TOUS LES TESTS SONT PASSÉS !')
        console.log('✅ L\'application fonctionne parfaitement en mode dev')
        console.log('\n📋 Vous pouvez maintenant:')
        console.log('   1. Ouvrir http://localhost:3000 dans votre navigateur')
        console.log('   2. Tester manuellement les moyens de paiement')
        console.log('   3. Créer des courses et vérifier les paiements')
    } else if (percentage >= 80) {
        console.log('⚠️  La plupart des tests sont passés')
        console.log('   Quelques problèmes mineurs détectés')
    } else {
        console.log('❌ Des problèmes importants ont été détectés')
        console.log('   Vérifiez que npm run dev est en cours d\'exécution')
    }

    console.log('='.repeat(70))
}

// Exécuter les tests
testLiveApplication().catch(error => {
    console.error('\n❌ ERREUR FATALE:', error)
    process.exit(1)
})
